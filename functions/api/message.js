export async function onRequestPost({ request, env }) {
  const { occasion, lang, title } = await request.json();
  const prompt = `Write 3 short invitation messages (max 25 words each).
Occasion: ${String(occasion).slice(0, 20)}. Language: ${String(lang).slice(0, 10)}. For: ${String(title).slice(0, 60)}.
Each must contain the literal placeholder {name}. Do not include date or venue.
Return only a JSON array of 3 strings.`;

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${env.GEMINI_MODEL}:generateContent`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: 'application/json' }
      })
    });
  if (!res.ok) return new Response('AI error', { status: 502 });
  const data = await res.json();
  return new Response(data.candidates[0].content.parts[0].text, {
    headers: { 'Content-Type': 'application/json' }
  });
}
