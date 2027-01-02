import { allow, askGemini } from "../lib/gemini.js";
import { findUnit } from "../public/curriculum.js";

export default async function handler(req, res) {
  try {
    if (!(await allow(req, res))) return;
    const grade = Number(req.body?.grade);
    const unit = findUnit(req.body?.subject, grade, req.body?.unit);
    const lesson = unit?.lessons.find(item => item.id === req.body?.lesson);
    if (!lesson) return res.status(400).json({ error: "Please choose a lesson." });

    const text = await askGemini({
      system_instruction: { parts: [{ text: "You write short, accurate lessons for school students. Plain text only: no markdown, no LaTeX. Check every calculation. Use these parts, each starting with its heading on its own line: 'The idea', 'Worked example', 'Watch out for'. Keep it under 300 words." }] },
      contents: [{ role: "user", parts: [{ text: `Lesson: ${lesson.title}. Unit: ${unit.title}. Grade ${grade} ${req.body.subject}. Michigan standards: ${unit.standards}.` }] }]
    });
    if (!text) return res.status(502).json({ error: "The lesson came out empty. Please try again." });
    return res.status(200).json({ text });
  } catch (error) {
    console.error("Lesson request failed:", error);
    return res.status(502).json({ error: "Couldn't write this lesson just now. Please try again." });
  }
}
