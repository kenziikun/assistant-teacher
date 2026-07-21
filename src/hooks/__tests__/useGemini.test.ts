import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useGemini } from '../useGemini';
import { callGemini } from '../../modules/gemini';

vi.mock('../../modules/gemini', () => ({
  callGemini: vi.fn(),
  GEMINI_API_URL: 'https://example.com',
}));

const mockCallGemini = vi.mocked(callGemini);

describe('useGemini', () => {
  beforeEach(() => {
    mockCallGemini.mockReset();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns loading then parsed data on success', async () => {
    mockCallGemini.mockResolvedValueOnce('{"foo":"bar"}');
    const parser = (raw: string) => JSON.parse(raw);
    const { result } = renderHook(() => useGemini('key-abc'));

    let promise: Promise<unknown> | undefined;
    act(() => {
      promise = result.current.generate('hello', parser);
    });
    expect(result.current.loading).toBe(true);
    await act(async () => {
      await promise;
    });
    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBeNull();
    expect(result.current.data).toEqual({ foo: 'bar' });
  });

  it('exposes error message on failure', async () => {
    mockCallGemini.mockRejectedValueOnce(new Error('boom'));
    const parser = (raw: string) => raw;
    const { result } = renderHook(() => useGemini('key-abc'));
    await act(async () => {
      await result.current.generate('hi', parser);
    });
    expect(result.current.error).toBe('boom');
    expect(result.current.data).toBeNull();
    expect(result.current.loading).toBe(false);
  });

  it('reset clears state', async () => {
    mockCallGemini.mockResolvedValueOnce('{}');
    const { result } = renderHook(() => useGemini('key-abc'));
    await act(async () => {
      await result.current.generate('hi', (r) => r);
    });
    expect(result.current.data).toBe('{}');
    act(() => result.current.reset());
    expect(result.current.data).toBeNull();
    expect(result.current.error).toBeNull();
  });
});
