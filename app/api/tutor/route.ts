export const runtime = "nodejs";

const firebaseApiKey = "AIzaSyBJ1oWQWGPCHlxtVrTF7_jUJ-Nw1cSRos";

export async function POST(request: Request) {
  try {
    const authorization = request.headers.get("authorization") || "";
    const token = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
    if (!token) return Response.json({ error: "Please sign in again." }, { status: 401 });

    const identityResponse = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${firebaseApiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken: token }),
        cache: "no-store",
      }
    );
    if (!identityResponse.ok) return Response.json({ error: "Your sign-in expired. Please sign in again." }, { status: 401 });

    const { question, grade } = await request.json();
    if (typeof question !== "string" || !question.trim() || question.length > 4000) {
      return Response.json({ error: "Please enter a question (up to 4,000 characters)." }, { status: 400 });
    }
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return Response.json({ error: "The Gemini key is not configured on the server yet." }, { status: 503 });

    const safeGrade = [7, 8, 9, 10].includes(Number(grade)) ? Number(grade) : 7;
    const systemInstruction = `You are LearnLoop, a clear, patient personal tutor for a Grade ${safeGrade} student.
Your job is to respond to the student's actual message, not to run a generic tutoring script.
Rules:
- Start by directly addressing the question or problem they asked about. Give a useful explanation immediately, in language suitable for their grade.
- If they say they know nothing, are confused, or do not understand, start from the beginning and explain the key idea in small steps. Never repeat "What do you already know?" or the same generic prompt.
- For a problem, show the first meaningful steps and explain why each step works. Ask at most one specific follow-up question after giving useful help.
- If the topic is far beyond their grade, say so kindly, then give a simple, accurate introduction rather than refusing or pretending they should already know it.
- Do not invent facts. Distinguish established results from unsolved conjectures.
- Use plain text only. Avoid LaTeX delimiters, raw markup, and complicated notation; write equations in readable text.
- Be encouraging, concise, and never shame the student.`;

    const aiResponse = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemInstruction }] },
          contents: [{ role: "user", parts: [{ text: question.trim() }] }],
          generationConfig: { temperature: 0.45, maxOutputTokens: 900 },
        }),
        cache: "no-store",
      }
    );
    const result = await aiResponse.json();
    if (!aiResponse.ok) return Response.json({ error: "Gemini couldn't answer right now. Check the API key and its access in Google AI Studio." }, { status: 502 });
    const answer = result.candidates?.[0]?.content?.parts?.map((part: { text?: string }) => part.text || "").join("").trim();
    if (!answer) return Response.json({ error: "The tutor didn't return an answer. Please try again." }, { status: 502 });
    return Response.json({ answer });
  } catch {
    return Response.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
