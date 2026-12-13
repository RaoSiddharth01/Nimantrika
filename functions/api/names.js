export async function onRequestPost({ request, env }) {
  const { texts } = await request.json();
  const input = texts.slice(0, 3).map(s => String(s).slice(0, 80));
  const prompt = `For each string in this JSON array of Indian names or places, return an object
{"en": Latin spelling, "hi": Devanagari transliteration, "gender": "m", "f" or "u"}.
Return only a JSON array in the same order. Input: ${JSON.stringify(input)}`;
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
  return new Response(data.candidates[0].content.parts[0].text, { headers: { 'Content-Type': 'application/json' } });
}
