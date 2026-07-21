export const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
export const DEFAULT_GROQ_MODEL = 'llama-3.3-70b-versatile';
export const DEFAULT_TEMPERATURE = 0.7;

export interface GroqRequest {
  apiKey: string;
  prompt: string;
}

export async function callGroq({ apiKey, prompt }: GroqRequest): Promise<string> {
  if (!apiKey) {
    throw new Error('API key kosong');
  }
  const res = await fetch(GROQ_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
      model: DEFAULT_GROQ_MODEL,
      response_format: { type: 'json_object' },
      temperature: DEFAULT_TEMPERATURE,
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
    throw new Error(`Gagal memanggil Groq: ${message}`);
  }

  const data = await res.json();
  const text = data?.choices?.[0]?.message?.content;
  if (typeof text !== 'string') {
    throw new Error('Respons Groq tidak memiliki teks');
  }
  return text;
}
