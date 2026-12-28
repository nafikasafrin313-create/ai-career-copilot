export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Use POST" });
  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(500).json({ error: "GEMINI_API_KEY is not set in Vercel" });

  const { skills = "", role = "", level = "" } = req.body || {};
  if (!skills.trim() || !role.trim()) return res.status(400).json({ error: "Enter your skills and target role" });

  const prompt = `You are a career coach for students.
Current skills: ${skills.slice(0, 1000)}
Target role: ${role.slice(0, 200)}
Level: ${level.slice(0, 50)}
Reply in plain text (no markdown symbols) with these sections:
1. Skill gap
2. 3-month roadmap
3. Three project ideas
4. Five interview questions
Be specific and concise.`;

  try {
    const r = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
    });
    const data = await r.json();
    if (!r.ok) return res.status(r.status).json({ error: data.error?.message || "Gemini request failed" });
    const text = (data.candidates?.[0]?.content?.parts || []).map(p => p.text || "").join("");
    if (!text) return res.status(502).json({ error: "Empty reply. Try again." });
    res.status(200).json({ text });
  } catch {
    res.status(500).json({ error: "Could not reach Gemini. Try again." });
  }
}
