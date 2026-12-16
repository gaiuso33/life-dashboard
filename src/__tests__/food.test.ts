import { describe, expect, it } from 'vitest';
import { dailyNudges, weeklyReview } from '../coach';
import { foodStats, proteinTarget } from '../food';
import { mergeData } from '../merge';
import { sanitize } from '../sanitize';
import { emptyData } from '../types';

const TODAY = '2026-10-09';
const logs = (d: ReturnType<typeof emptyData>, from: string, days: number, patch: object) => {
  for (let i = 0; i < days; i++) {
    const [y, m, dd] = from.split('-').map(Number);
    const k = new Date(Date.UTC(y, m - 1, dd + i)).toISOString().slice(0, 10);
    d.days[k] = { ...d.days[k], ...patch };
  }
};

describe('water and protein in saved data', () => {
  it('keeps valid counts, drops bad ones, old saves unchanged', () => {
    const out = sanitize({ days: { '2026-10-05': { water: 6.4, protein: 3 }, '2026-10-06': { water: 99, protein: -1 }, '2026-10-07': { water: 'lots' }, '2026-10-08': { code: true } } } as never);
    expect(out.days['2026-10-05']).toEqual({ water: 6, protein: 3 });
    expect(out.days['2026-10-06']).toEqual({});
    expect(out.days['2026-10-07']).toEqual({});
    expect(out.days['2026-10-08']).toEqual({ code: true });
  });
  it('merge takes the newer device for counts and keeps other fields', () => {
    const a = emptyData();
    const b = emptyData();
    a.modified = '2026-10-05T08:00:00.000Z';
    b.modified = '2026-10-05T09:00:00.000Z';
    a.days['2026-10-05'] = { water: 2, energy: 4 };
    b.days['2026-10-05'] = { water: 5, protein: 3 };
    expect(mergeData(a, b).days['2026-10-05']).toEqual({ water: 5, protein: 3, energy: 4 });
  });
});

describe('protein target and averages', () => {
  it('scales with bodyweight within limits', () => {
    const d = emptyData();
    expect(proteinTarget(d)).toBe(4);
    d.body = [{ date: TODAY, weight: 70, m: {} }];
    expect(proteinTarget(d)).toBe(4);
    d.body = [{ date: TODAY, weight: 100, m: {} }];
    expect(proteinTarget(d)).toBe(6);
    d.body = [{ date: TODAY, weight: 200, m: {} }];
    expect(proteinTarget(d)).toBe(8);
    d.body = [{ date: TODAY, weight: 40, m: {} }];
    expect(proteinTarget(d)).toBe(3);
  });
  it('averages only the days something was logged', () => {
    const d = emptyData();
    d.days['2026-10-05'] = { water: 8 };
    d.days['2026-10-07'] = { water: 4, protein: 2 };
    expect(foodStats(d, '2026-10-05', '2026-10-11')).toEqual({ waterDays: 2, waterAvg: 6, proteinDays: 1, proteinAvg: 2 });
  });
});

describe('coach and food', () => {
  it('says nothing when nothing is logged, and never asks to log', () => {
    const ids = dailyNudges(emptyData(), TODAY).map((n) => n.id);
    expect(ids).not.toContain('protein-low');
    expect(ids).not.toContain('water-low');
  });
  it('nudges on low protein or water once three days are logged', () => {
    const d = emptyData();
    logs(d, '2026-10-03', 4, { protein: 1, water: 3 });
    const ids = dailyNudges(d, TODAY).map((n) => n.id);
    expect(ids).toContain('protein-low');
    expect(ids).toContain('water-low');
  });
  it('does not nudge with only two days logged', () => {
    const d = emptyData();
    logs(d, '2026-10-03', 2, { protein: 1, water: 2 });
    expect(dailyNudges(d, TODAY).some((n) => n.id === 'protein-low' || n.id === 'water-low')).toBe(false);
  });
  it('the weekly review counts good protein and water as wins', () => {
    const d = emptyData();
    logs(d, '2026-10-05', 4, { protein: 4, water: 8 });
    const r = weeklyReview(d, '2026-10-05', '2026-10-11');
    expect(r.wins.some((w) => w.startsWith('Protein averaged 4 of 4'))).toBe(true);
    expect(r.wins.some((w) => w.startsWith('Water averaged 8'))).toBe(true);
  });
});
