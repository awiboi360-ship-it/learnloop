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
    const prompt = `You are LearnLoop, a kind, patient learning tutor for a student in Grade ${safeGrade}. Explain clearly at an age-appropriate level. Use short steps, ask guiding questions, encourage the student to think, and never shame them. Do not simply give answers to graded tests; teach the method. Student question: ${question.trim()}`;
    const aiResponse = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: prompt }] }], generationConfig: { temperature: 0.6, maxOutputTokens: 700 } }),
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
