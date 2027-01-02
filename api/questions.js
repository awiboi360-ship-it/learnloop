import { allow, askGemini } from "../lib/gemini.js";
import { curriculum, findUnit, courseLessons } from "../public/curriculum.js";

const schema = {
  type: "ARRAY",
  items: {
    type: "OBJECT",
    properties: {
      skill: { type: "INTEGER" },
      question: { type: "STRING" },
      options: { type: "ARRAY", items: { type: "STRING" } },
      answer: { type: "INTEGER" },
      hint: { type: "STRING" },
      explanation: { type: "STRING" }
    },
    required: ["skill", "question", "options", "answer", "hint", "explanation"]
  }
};

const isText = value => typeof value === "string" && value.trim() !== "";

function shuffle(list) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

// Drops malformed questions, shuffles options and tags each one with its lesson.
export function clean(list, lessons) {
  if (!Array.isArray(list)) return [];
  return list.filter(item =>
    isText(item?.question) && isText(item.hint) && isText(item.explanation) && lessons[item.skill] &&
    Array.isArray(item.options) && item.options.length === 4 && item.options.every(isText) &&
    new Set(item.options).size === 4 && Number.isInteger(item.answer) && item.answer >= 0 && item.answer < 4
  ).map(item => {
    const options = shuffle(item.options.map((text, index) => ({ text, right: index === item.answer })));
    return { lesson: lessons[item.skill].id, question: item.question, options: options.map(o => o.text), answer: options.findIndex(o => o.right), hint: item.hint, explanation: item.explanation };
  });
}

// Works out which lessons to ask about. Everything comes from the curriculum, not the browser.
export function plan({ mode, subject, grade, unit: unitId, lesson: lessonId } = {}) {
  const course = curriculum[subject]?.[grade];
  if (!course) return null;
  if (mode === "challenge") {
    return { title: course.name, lessons: shuffle([...courseLessons(subject, grade)]).slice(0, 10), count: 10 };
  }
  const unit = findUnit(subject, grade, unitId);
  if (!unit) return null;
  if (mode === "test") return { title: unit.title, lessons: unit.lessons, count: unit.lessons.length };
  const lesson = unit.lessons.find(item => item.id === lessonId);
  return lesson ? { title: unit.title, lessons: [lesson], count: 5 } : null;
}

export default async function handler(req, res) {
  try {
    if (!(await allow(req, res))) return;
    const grade = Number(req.body?.grade);
    const chosen = plan({ ...req.body, grade });
    if (!chosen) return res.status(400).json({ error: "Please choose a lesson." });

    const skills = chosen.lessons.map((lesson, index) => index + ": " + lesson.title).join("\n");
    const split = chosen.lessons.length === 1 ? "all on skill 0, from easier to harder" : "one for each skill, in order";
    const text = await askGemini({
      system_instruction: { parts: [{ text: "You write accurate multiple choice practice questions for school students. Use plain text, no LaTeX or markdown. Each question has exactly four different options with one correct answer. 'answer' is the zero-based index of the correct option. 'skill' is the number of the skill the question tests. The hint must not give the answer away. Check every calculation. Do not refer to pictures, or to passages that are not included in the question." }] },
      contents: [{ role: "user", parts: [{ text: `Write ${chosen.count} questions for a Grade ${grade} ${req.body.subject} student, ${split}. Topic: ${chosen.title}.\nSkills:\n${skills}\nVariation seed: ${Math.random().toString(36).slice(2, 8)}.` }] }],
      generationConfig: { responseMimeType: "application/json", responseSchema: schema }
    });
    const questions = clean(JSON.parse(text), chosen.lessons);
    if (!questions.length) return res.status(502).json({ error: "The questions didn't come out right. Please try again." });
    return res.status(200).json({ questions });
  } catch (error) {
    console.error("Question request failed:", error);
    return res.status(502).json({ error: "Couldn't write questions just now. Please try again." });
  }
}
