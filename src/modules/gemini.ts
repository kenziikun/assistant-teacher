export const GEMINI_API_URL =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent';

export interface GeminiRequest {
  apiKey: string;
  prompt: string;
}

export async function callGemini({ apiKey, prompt }: GeminiRequest): Promise<string> {
  if (!apiKey) {
    throw new Error('API key kosong');
  }
  const url = `${GEMINI_API_URL}?key=${encodeURIComponent(apiKey)}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        response_mime_type: 'application/json',
        temperature: 0.7,
      },
    }),
  });

  if (!res.ok) {
    let message = `HTTP ${res.status}`;
    try {
      const data = await res.json();
      if (data?.error?.message) message = data.error.message;
    } catch {
      /* ignore */
    }
    throw new Error(`Gagal memanggil Gemini: ${message}`);
  }

  const data = await res.json();
  const candidate = data?.candidates?.[0];
  const text = candidate?.content?.parts?.[0]?.text;
  if (typeof text !== 'string') {
    throw new Error('Respons Gemini tidak memiliki teks');
  }
  return text;
}
