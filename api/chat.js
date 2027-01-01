// Public Firebase web key: same value as in public/app.js.
const firebaseApiKey = "AIzaSyBJ1oWQWGPCHlxtVrTF7_jUJ-tNw1cSRos";

async function isSignedIn(authorization = "") {
  const token = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
  if (!token) return false;
  const response = await fetch(
    "https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=" + firebaseApiKey,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken: token })
    }
  );
  return response.ok;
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
  } catch (error) {
    console.error("Sign-in check failed:", error);
    return res.status(502).json({ error: "Couldn't check your sign-in. Please try again." });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "The tutor is not configured yet. Add the Gemini API key in Vercel and redeploy." });
  }

  const message = typeof req.body?.message === "string" ? req.body.message.trim() : "";
  if (!message || message.length > 4000) {
    return res.status(400).json({ error: "Please enter a question under 4,000 characters." });
  }

  try {
    const upstream = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent?key=" + encodeURIComponent(apiKey),
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          system_instruction: {
            parts: [{
              text: "You are LearnLoop, a kind, patient personal tutor for students in grades 7–10. Explain ideas clearly in age-appropriate language. Guide students step by step, ask helpful questions, give hints before full solutions when appropriate, and encourage them without being patronizing. Use short paragraphs and simple examples. Do not simply do graded assignments for students; teach them how to solve the problem. If a question is outside school learning, answer briefly and safely."
            }]
          },
          contents: [{ role: "user", parts: [{ text: message }] }]
        })
      }
    );

    const result = await upstream.json();
    if (!upstream.ok) {
      console.error("Gemini API error:", result?.error?.message || upstream.status);
      return res.status(502).json({ error: "Gemini couldn't answer just now. Please try again." });
    }

    const reply = result?.candidates?.[0]?.content?.parts
      ?.map(part => part.text || "")
      .join("")
      .trim();

    if (!reply) {
      return res.status(502).json({ error: "Gemini returned an empty answer. Please try again." });
    }

    return res.status(200).json({ reply });
  } catch (error) {
    console.error("Tutor request failed:", error);
    return res.status(500).json({ error: "Something went wrong. Please try again." });
  }
}