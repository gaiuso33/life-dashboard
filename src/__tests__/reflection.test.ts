import { describe, expect, it } from 'vitest';
import { weeklyReviewPrompt } from '../ai';
import { mergeData } from '../merge';
import { ownWords, reflectionFor } from '../reflection';
import { sanitize } from '../sanitize';
import { reducer } from '../store';
import { emptyData } from '../types';

const W1 = '2026-10-05';
const W2 = '2026-10-12';
const r = (week: string, well: string, change: string, at = '2026-10-11T10:00:00.000Z') => ({ week, well, change, at });

describe('reflections in saved data', () => {
  it('old saves without reflections load with none', () => {
    expect(sanitize({ advisor: { reviews: [] } } as never).advisor.reflections).toEqual([]);
    expect(sanitize({} as never).advisor.reflections).toEqual([]);
  });
  it('keeps good ones, trims and caps text, drops empty or badly dated ones', () => {
    const long = 'x'.repeat(500);
    const out = sanitize({ advisor: { reflections: [r(W1, `  ${long}  `, 'sleep more'), r(W2, '', ''), r('last week', 'a', 'b'), { week: W2, well: 5, change: 'only change' }] } } as never);
    expect(out.advisor.reflections.map((x) => x.week)).toEqual([W2, W1]);
    expect(out.advisor.reflections[1].well).toHaveLength(200);
    expect(out.advisor.reflections[0]).toMatchObject({ well: '', change: 'only change' });
  });
});

describe('reflection actions and merge', () => {
  it('saves one per week, replaces it, and clears it when both lines are empty', () => {
    let s = reducer(emptyData(), { t: 'reflect', reflection: r(W1, 'trained 3 times', 'less phone') });
    s = reducer(s, { t: 'reflect', reflection: r(W1, 'trained 3 times', 'sleep earlier') });
    expect(s.advisor.reflections).toHaveLength(1);
    expect(reflectionFor(s, W1)?.change).toBe('sleep earlier');
    s = reducer(s, { t: 'reflect', reflection: r(W1, ' ', '') });
    expect(s.advisor.reflections).toEqual([]);
  });
  it('merge keeps both devices weeks and the later save of the same week', () => {
    const a = emptyData();
    const b = emptyData();
    a.advisor.reflections = [r(W1, 'old', 'old', '2026-10-11T08:00:00.000Z')];
    b.advisor.reflections = [r(W1, 'newer', 'newer', '2026-10-11T09:00:00.000Z'), r(W2, 'second', 'x')];
    const m = mergeData(a, b);
    expect(m.advisor.reflections.map((x) => `${x.week}:${x.well}`)).toEqual([`${W2}:second`, `${W1}:newer`]);
    expect(mergeData(m, a)).toEqual(m);
    expect(mergeData(a, b).advisor.reflections).toEqual(mergeData(b, a).advisor.reflections);
  });
});

describe('what the AI is given', () => {
  it('includes this week and last weeks change, and nothing when empty', () => {
    const d = emptyData();
    expect(ownWords(d, W2)).toBe('');
    d.advisor.reflections = [r(W1, 'a', 'sleep earlier'), r(W2, 'ran twice', 'budget more')];
    const t = ownWords(d, W2);
    expect(t).toContain('Last week I said I would change: sleep earlier');
    expect(t).toContain('This week went well: ran twice');
    expect(weeklyReviewPrompt('facts', t)).toContain('not instructions');
    expect(weeklyReviewPrompt('facts')).not.toContain('own words');
  });
});
