// Shared by the API routes: sign-in check and the Gemini call.
import { firebaseConfig } from "../public/firebase-config.js";

export async function isSignedIn(authorization = "") {
  const token = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
  if (!token) return false;
  const response = await fetch(
    "https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=" + firebaseConfig.apiKey,
    { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ idToken: token }) }
  );
  return response.ok;
}

export async function askGemini(body) {
  const upstream = await fetch(
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=" + encodeURIComponent(process.env.GEMINI_API_KEY),
    { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }
  );
  const result = await upstream.json();
  if (!upstream.ok) throw new Error(result?.error?.message || "Gemini returned " + upstream.status);
  return result?.candidates?.[0]?.content?.parts?.map(part => part.text || "").join("").trim() || "";
}

// Rejects anything but a signed-in POST. Returns true when the request may continue.
export async function allow(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    res.status(405).json({ error: "Method not allowed." });
  } else if (!(await isSignedIn(req.headers.authorization))) {
    res.status(401).json({ error: "Please sign in again." });
  } else if (!process.env.GEMINI_API_KEY) {
    res.status(500).json({ error: "The tutor is not configured yet." });
  } else {
    return true;
  }
  return false;
}
