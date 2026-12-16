import { describe, expect, it } from 'vitest';
import { dailyNudges, fmtStudy, nextDeadline, studyStats, weeklyReview } from '../coach';
import { mergeData } from '../merge';
import { sanitize } from '../sanitize';
import { emptyData } from '../types';

const MON = '2026-10-05';
const FRI = '2026-10-09';
const deadline = (date: string, title = 'Stats project chapter 4') => ({ id: `dl-${date}`, date, title, kind: 'deadline' as const, amount: 0, repeat: 'none' as const, doneOn: [] as string[] });

describe('study in the daily log and plans', () => {
  it('keeps valid minutes and a deadline, drops bad values', () => {
    const out = sanitize({ days: { '2026-10-05': { study: 90.4 }, '2026-10-06': { study: -5 }, '2026-10-07': { study: 5000 }, '2026-10-08': { study: 'lots' } }, plans: [deadline('2026-10-20')] } as never);
    expect(out.days['2026-10-05']).toEqual({ study: 90 });
    for (const d of ['2026-10-06', '2026-10-07', '2026-10-08']) expect(out.days[d]).toEqual({});
    expect(out.plans[0].kind).toBe('deadline');
  });

  it('old saves without study load unchanged', () => {
    const out = sanitize({ days: { '2026-10-05': { code: true, energy: 3 } } } as never);
    expect(out.days['2026-10-05']).toEqual({ code: true, energy: 3 });
  });

  it('merges: newer minutes win and other fields stay', () => {
    const a = emptyData();
    a.days[MON] = { study: 30, energy: 3 };
    const b = emptyData();
    b.days[MON] = { study: 90 };
    a.modified = '2026-10-05T08:00:00.000Z';
    b.modified = '2026-10-05T09:00:00.000Z';
    expect(mergeData(a, b).days[MON]).toEqual({ study: 90, energy: 3 });
  });
});

describe('study stats and formatting', () => {
  it('adds up minutes and counts days', () => {
    const d = emptyData();
    d.days[MON] = { study: 60 };
    d.days['2026-10-06'] = { study: 90 };
    expect(studyStats(d, MON, '2026-10-11')).toEqual({ minutes: 150, days: 2 });
    expect(fmtStudy(45)).toBe('45 min');
    expect(fmtStudy(60)).toBe('1 h');
    expect(fmtStudy(150)).toBe('2 h 30 min');
  });
});

describe('coach and study', () => {
  it('nudges when a deadline is a few days away, and not once it is ticked off', () => {
    const d = emptyData();
    d.plans = [deadline('2026-10-13')];
    expect(nextDeadline(d, FRI, 14)?.item.title).toBe('Stats project chapter 4');
    expect(dailyNudges(d, FRI).some((n) => n.id === 'study-deadline')).toBe(true);
    d.plans[0].doneOn = ['2026-10-13'];
    expect(dailyNudges(d, FRI).some((n) => n.id === 'study-deadline')).toBe(false);
  });

  it('nudges for no study only when a deadline is within two weeks', () => {
    const d = emptyData();
    expect(dailyNudges(d, FRI).some((n) => n.id === 'study-none')).toBe(false);
    d.plans = [deadline('2026-10-20')];
    expect(dailyNudges(d, FRI).some((n) => n.id === 'study-none')).toBe(true);
    d.days[FRI] = { study: 30 };
    expect(dailyNudges(d, FRI).some((n) => n.id === 'study-none')).toBe(false);
  });

  it('the weekly review counts study as a win from five hours', () => {
    const d = emptyData();
    for (const day of ['2026-10-05', '2026-10-06', '2026-10-07']) d.days[day] = { study: 100 };
    const r = weeklyReview(d, MON, '2026-10-11');
    expect(r.wins.some((w) => w.startsWith('Studied 5 h'))).toBe(true);
  });
});
