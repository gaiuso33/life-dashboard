import { beforeEach, describe, expect, it } from 'vitest';
import { costOf, estimateTokens, fmtCost, loadPrices, messageSizes, savePrices } from '../aiCost';

const store = new Map<string, string>();
beforeEach(() => {
  store.clear();
  (globalThis as unknown as { window: unknown }).window = { localStorage: { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) } };
});

describe('token and cost estimates', () => {
  it('counts about four characters to a token', () => {
    expect(estimateTokens('abcd')).toBe(1);
    expect(estimateTokens('abcde')).toBe(2);
    expect(estimateTokens('')).toBe(0);
  });
  it('works out cost from prices per million tokens', () => {
    expect(costOf(1_000_000, 0, { input: 3, output: 15 })).toBe(3);
    expect(costOf(2000, 700, { input: 1, output: 5 })).toBeCloseTo(0.0055, 6);
  });
  it('formats small amounts without scientific notation', () => {
    expect(fmtCost(0)).toBe('0');
    expect(fmtCost(0.00001)).toBe('less than 0.0001');
    expect(fmtCost(0.00123)).toBe('0.0012');
    expect(fmtCost(0.0456)).toBe('0.046');
    expect(fmtCost(2.5)).toBe('2.50');
  });
  it('a review is bigger than a chat question, and both grow with the summary', () => {
    const a = messageSizes('{}', 'short review', '');
    const b = messageSizes('x'.repeat(4000), 'short review', '');
    expect(a.reviewIn).toBeGreaterThan(a.chatIn);
    expect(b.chatIn).toBeGreaterThan(a.chatIn + 900);
  });
});

describe('prices stay on the device, per provider', () => {
  it('saves, loads and clears them', () => {
    expect(loadPrices('anthropic')).toBeNull();
    savePrices('anthropic', { input: 1, output: 5 });
    expect(loadPrices('anthropic')).toEqual({ input: 1, output: 5 });
    expect(loadPrices('openai')).toBeNull();
    savePrices('anthropic', null);
    expect(loadPrices('anthropic')).toBeNull();
  });
  it('ignores damaged values', () => {
    store.set('life-dashboard:ai-price:anthropic', '{"input":"a","output":2}');
    expect(loadPrices('anthropic')).toBeNull();
    store.set('life-dashboard:ai-price:anthropic', 'not json');
    expect(loadPrices('anthropic')).toBeNull();
  });
  it('never touches the saved data or the export', () => {
    savePrices('anthropic', { input: 1, output: 5 });
    expect([...store.keys()].every((k) => k.startsWith('life-dashboard:ai-price'))).toBe(true);
  });
});
