import { firebaseConfig } from "../public/firebase-config.js";

const SUBJECTS = ["Mathematics", "Science", "English"];

async function isSignedIn(authorization = "") {
  const token = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
  if (!token) return false;
  const response = await fetch(
    "https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=" + firebaseConfig.apiKey,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken: token })
    }
  );
  return response.ok;
}

function instructions(grade, subject) {
  return `You are LearnLoop, a clear, patient personal tutor for a Grade ${grade} student studying ${subject}.
- Respond to what the student actually asked, using the conversation so far.
- If they are confused, explain the idea from the beginning in small steps, in a different way than before.
- For a problem, show the first steps and why they work, then ask at most one specific follow-up question.
- Do not simply do graded assignments for them; teach them how to solve it.
- If a question is outside school learning, answer briefly and safely.
- Do not invent facts. Use plain text, with no LaTeX or markdown.`;
}

// Keeps only well-formed turns, so the browser cannot send arbitrary content.
function cleanHistory(history) {
  if (!Array.isArray(history)) return [];
  const turns = history
    .slice(-10)
    .filter(turn => ["user", "model"].includes(turn?.role) && typeof turn.text === "string" && turn.text)
    .map(turn => ({ role: turn.role, parts: [{ text: turn.text.slice(0, 4000) }] }));
  while (turns.length && turns[0].role !== "user") turns.shift();
  return turns;
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed." });
  }

  try {
    if (!(await isSignedIn(req.headers.authorization))) {
      return res.status(401).json({ error: "Please sign in again." });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: "The tutor is not configured yet." });
    }

    const message = typeof req.body?.message === "string" ? req.body.message.trim() : "";
    if (!message || message.length > 4000) {
      return res.status(400).json({ error: "Please enter a question under 4,000 characters." });
    }
    const grade = [7, 8, 9, 10].includes(Number(req.body.grade)) ? Number(req.body.grade) : 7;
    const subject = SUBJECTS.includes(req.body.subject) ? req.body.subject : "school subjects";

    const upstream = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent?key=" + encodeURIComponent(apiKey),
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: instructions(grade, subject) }] },
          contents: [...cleanHistory(req.body.history), { role: "user", parts: [{ text: message }] }]
        })
      }
    );

    const result = await upstream.json();
    if (!upstream.ok) {
      console.error("Gemini API error:", result?.error?.message || upstream.status);
      return res.status(502).json({ error: "The tutor couldn't answer just now. Please try again." });
    }
    const reply = result?.candidates?.[0]?.content?.parts?.map(part => part.text || "").join("").trim();
    if (!reply) {
      return res.status(502).json({ error: "The tutor returned an empty answer. Please try again." });
    }
    return res.status(200).json({ reply });
  } catch (error) {
    console.error("Tutor request failed:", error);
    return res.status(500).json({ error: "Something went wrong. Please try again." });
  }
}
