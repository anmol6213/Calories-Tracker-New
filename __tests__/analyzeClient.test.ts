import { analyzeImage } from '../services/analyze';

const okBody = { isFood: true, items: [{ name: 'Egg', calories: 70 }], totalCalories: 70 };
const resp = (ok: boolean, status: number, body: unknown) => ({ ok, status, json: async () => body }) as unknown as Response;

describe('analyzeImage client', () => {
  it('returns a validated result', async () => {
    const f = jest.fn().mockResolvedValue(resp(true, 200, okBody));
    await expect(analyzeImage('abc', f as unknown as typeof fetch, 'https://example.test')).resolves.toMatchObject({ totalCalories: 70 });
    expect(f.mock.calls[0][0]).toMatch(/\/api\/analyze$/);
  });

  it('surfaces the server error message', async () => {
    const f = jest.fn().mockResolvedValue(resp(false, 429, { error: 'Too many requests.' }));
    await expect(analyzeImage('abc', f as unknown as typeof fetch, 'https://example.test')).rejects.toThrow('Too many requests.');
  });

  it('rejects a malformed success response', async () => {
    const f = jest.fn().mockResolvedValue(resp(true, 200, { nope: true }));
    await expect(analyzeImage('abc', f as unknown as typeof fetch, 'https://example.test')).rejects.toThrow('Unexpected response');
  });
});
