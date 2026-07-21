import { useState, useCallback } from 'react';
import { callGemini } from '../modules/gemini';

export interface UseGeminiResult<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  generate: (prompt: string, parser: (raw: string) => T) => Promise<T | null>;
  reset: () => void;
}

export function useGemini<T>(apiKey: string): UseGeminiResult<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const generate = useCallback(
    async (prompt: string, parser: (raw: string) => T): Promise<T | null> => {
      setLoading(true);
      setError(null);
      try {
        const text = await callGemini({ apiKey, prompt });
        const parsed = parser(text);
        setData(parsed);
        return parsed;
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Kesalahan tidak diketahui';
        setError(msg);
        return null;
      } finally {
        setLoading(false);
      }
    },
    [apiKey]
  );

  const reset = useCallback(() => {
    setData(null);
    setError(null);
    setLoading(false);
  }, []);

  return { data, loading, error, generate, reset };
}
