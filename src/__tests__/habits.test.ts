import { describe, expect, it } from 'vitest';
import { dailyNudges } from '../coach';
import { activeHabits, goalPercent, habitDays } from '../habits';
import { mergeData } from '../merge';
import { sanitize } from '../sanitize';
import { reducer } from '../store';
import { emptyData, MAX_HABITS } from '../types';
import type { AppData } from '../types';

const habit = (id: string, order: number, extra = {}) => ({ id, name: id, order, ...extra });

describe('habits and goals in saved data', () => {
  it('old saves without habits or goals load with none, day logs unchanged', () => {
    const out = sanitize({ days: { '2026-10-05': { code: true } } } as never);
    expect(out.habits).toEqual([]);
    expect(out.goals).toEqual([]);
    expect(out.days['2026-10-05']).toEqual({ code: true });
  });

  it('keeps good habits and goals and drops broken ones', () => {
    const out = sanitize({
      habits: [habit('a', 0), { id: 'b', name: '   ', order: 1 }, { name: 'no id' }, habit('c', 2, { archived: true })],
      goals: [{ id: 'g1', title: 'Read 12 books', target: 12, progress: 3, unit: 'books', deadline: '2026-12-31' }, { id: 'g2', title: 'zero', target: 0, progress: 0 }, { id: 'g3', title: 'bad date', target: 5, progress: -2, deadline: 'soon' }],
      days: { '2026-10-05': { habits: ['a', 'a', 7] } },
    } as never);
    expect(out.habits.map((h) => h.id)).toEqual(['a', 'c']);
    expect(out.habits[1].archived).toBe(true);
    expect(out.goals.map((g) => g.id)).toEqual(['g1', 'g3']);
    expect(out.goals[1]).toEqual({ id: 'g3', title: 'bad date', target: 5, progress: 0, unit: '' });
    expect(out.days['2026-10-05'].habits).toEqual(['a']);
  });
});

describe('habits and goals merge', () => {
  const two = () => {
    const a = emptyData();
    const b = emptyData();
    a.modified = '2026-10-05T08:00:00.000Z';
    b.modified = '2026-10-05T09:00:00.000Z';
    return [a, b] as const;
  };
  it('unions habits from both devices and takes the newer rename', () => {
    const [a, b] = two();
    a.habits = [habit('x', 0, { name: 'Read' })];
    b.habits = [{ id: 'x', name: 'Read 20 min', order: 0 }, habit('y', 1)];
    const m = mergeData(a, b);
    expect(m.habits.map((h) => h.name)).toEqual(['Read 20 min', 'y']);
  });
  it('combines habit ticks for the same day', () => {
    const [a, b] = two();
    a.days['2026-10-05'] = { habits: ['x'] };
    b.days['2026-10-05'] = { habits: ['y'] };
    expect(mergeData(a, b).days['2026-10-05'].habits?.sort()).toEqual(['x', 'y']);
  });
  it('a goal deleted on one device stays deleted', () => {
    const [a, b] = two();
    const g = { id: 'g', title: 'T', target: 5, progress: 1, unit: '' };
    a.goals = [g];
    b.gone = ['g'];
    expect(mergeData(a, b).goals).toEqual([]);
  });
  it('merging twice changes nothing', () => {
    const [a, b] = two();
    a.habits = [habit('x', 0)];
    b.goals = [{ id: 'g', title: 'T', target: 5, progress: 1, unit: '' }];
    const once = mergeData(a, b);
    expect(mergeData(once, b)).toEqual(once);
  });
});

describe('habit actions', () => {
  const base = (): AppData => ({ ...emptyData(), habits: [habit('a', 0), habit('b', 1), habit('c', 2)] });
  it('moves, archives and shows only active ones in order, capped', () => {
    let s = reducer(base(), { t: 'habit-move', id: 'c', dir: -1 });
    expect(activeHabits(s.habits).map((h) => h.id)).toEqual(['a', 'c', 'b']);
    s = reducer(s, { t: 'habit-move', id: 'a', dir: -1 });
    expect(activeHabits(s.habits).map((h) => h.id)).toEqual(['a', 'c', 'b']);
    s = reducer(s, { t: 'habit-edit', id: 'c', patch: { archived: true } });
    expect(activeHabits(s.habits).map((h) => h.id)).toEqual(['a', 'b']);
    s = reducer(s, { t: 'habit-edit', id: 'c', patch: { archived: false } });
    expect(s.habits.find((h) => h.id === 'c')?.archived).toBeUndefined();
    const many = { ...emptyData(), habits: Array.from({ length: 9 }, (_, i) => habit(`h${i}`, i)) };
    expect(activeHabits(many.habits)).toHaveLength(MAX_HABITS);
  });
  it('toggles a habit for a day and counts the last seven days', () => {
    let s = reducer(base(), { t: 'habit-toggle', date: '2026-10-09', id: 'a' });
    s = reducer(s, { t: 'habit-toggle', date: '2026-10-08', id: 'a' });
    expect(s.days['2026-10-09'].habits).toEqual(['a']);
    expect(habitDays(s, 'a', '2026-10-09', 7)).toBe(2);
    s = reducer(s, { t: 'habit-toggle', date: '2026-10-09', id: 'a' });
    expect(s.days['2026-10-09'].habits).toBeUndefined();
  });
  it('deleting a goal records it as gone', () => {
    let s = reducer(emptyData(), { t: 'goal-add', goal: { id: 'g', title: 'T', target: 10, progress: 4, unit: 'km' } });
    expect(goalPercent(s.goals[0])).toBe(40);
    s = reducer(s, { t: 'goal-del', id: 'g' });
    expect(s.goals).toEqual([]);
    expect(s.gone).toContain('g');
  });
});

describe('goal nudge', () => {
  it('nudges for a goal due within a week that is not reached', () => {
    const d = emptyData();
    d.goals = [{ id: 'g', title: 'Read 12 books', target: 12, progress: 9, unit: 'books', deadline: '2026-10-14' }];
    const n = dailyNudges(d, '2026-10-09').find((x) => x.id === 'goal-near');
    expect(n?.text).toMatch(/9 of 12 books/);
    d.goals[0].progress = 12;
    expect(dailyNudges(d, '2026-10-09').some((x) => x.id === 'goal-near')).toBe(false);
  });
});
