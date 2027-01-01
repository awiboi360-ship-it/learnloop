import { allow, askGemini } from "../lib/gemini.js";
import { findUnit } from "../public/curriculum.js";

const schema = {
  type: "ARRAY",
  items: {
    type: "OBJECT",
    properties: {
      question: { type: "STRING" },
      options: { type: "ARRAY", items: { type: "STRING" } },
      answer: { type: "INTEGER" },
      hint: { type: "STRING" },
      explanation: { type: "STRING" }
    },
    required: ["question", "options", "answer", "hint", "explanation"]
  }
};

const isText = value => typeof value === "string" && value.trim() !== "";

// Drops malformed questions and shuffles options so the right one isn't always in the same place.
export function clean(list) {
  if (!Array.isArray(list)) return [];
  return list.filter(item =>
    isText(item?.question) && isText(item.hint) && isText(item.explanation) &&
    Array.isArray(item.options) && item.options.length === 4 && item.options.every(isText) &&
    new Set(item.options).size === 4 && Number.isInteger(item.answer) && item.answer >= 0 && item.answer < 4
  ).map(item => {
    const options = item.options.map((text, index) => ({ text, right: index === item.answer }));
    for (let i = options.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [options[i], options[j]] = [options[j], options[i]];
    }
    return { question: item.question, options: options.map(o => o.text), answer: options.findIndex(o => o.right), hint: item.hint, explanation: item.explanation };
  });
}

export default async function handler(req, res) {
  try {
    if (!(await allow(req, res))) return;
    const grade = Number(req.body?.grade);
    // The unit must exist in the curriculum, so the browser cannot choose the prompt.
    const unit = findUnit(req.body?.subject, grade, req.body?.unit);
    if (!unit) return res.status(400).json({ error: "Please choose a unit." });

    const text = await askGemini({
      system_instruction: { parts: [{ text: "You write accurate multiple choice practice questions for school students. Use plain text, no LaTeX or markdown. Each question has exactly four different options with one correct answer. 'answer' is the zero-based index of the correct option. The hint must not give the answer away. Check every calculation. Do not refer to pictures, or to passages that are not included in the question." }] },
      contents: [{ role: "user", parts: [{ text: `Write 5 questions for a Grade ${grade} ${req.body.subject} student. Unit: ${unit.title}. Topics: ${unit.topics}. Michigan standards: ${unit.standards}. Mix easier and harder questions. Variation seed: ${Math.random().toString(36).slice(2, 8)}.` }] }],
      generationConfig: { responseMimeType: "application/json", responseSchema: schema }
    });
    const questions = clean(JSON.parse(text));
    if (!questions.length) return res.status(502).json({ error: "The questions didn't come out right. Please try again." });
    return res.status(200).json({ questions });
  } catch (error) {
    console.error("Question request failed:", error);
    return res.status(502).json({ error: "Couldn't write questions just now. Please try again." });
  }
}
