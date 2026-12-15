import { describe, expect, it } from 'vitest';
import { dailyNudges, sleepStats, weeklyReview } from '../coach';
import { mergeData } from '../merge';
import { sanitize } from '../sanitize';
import { emptyData } from '../types';

const FRI = '2026-10-09'; // a legs day in the default program
const MON = '2026-10-05';

describe('sleep in the daily log', () => {
  it('is kept when valid and dropped when not', () => {
    const out = sanitize({ days: { '2026-10-05': { sleep: 7.5, rested: 4 }, '2026-10-06': { sleep: 30, rested: 9 }, '2026-10-07': { sleep: 'lots', rested: 2.5 }, '2026-10-08': { sleep: 6.26 } } } as never);
    expect(out.days['2026-10-05']).toEqual({ sleep: 7.5, rested: 4 });
    expect(out.days['2026-10-06']).toEqual({});
    expect(out.days['2026-10-07']).toEqual({});
    expect(out.days['2026-10-08']).toEqual({ sleep: 6.5 });
  });

  it('merges across devices: the newer value wins and nothing is lost', () => {
    const a = emptyData();
    a.days[MON] = { sleep: 6, energy: 3 };
    const b = emptyData();
    b.days[MON] = { sleep: 8, rested: 4 };
    a.modified = '2026-10-05T08:00:00.000Z';
    b.modified = '2026-10-05T09:00:00.000Z';
    const m = mergeData(a, b).days[MON];
    expect(m).toEqual({ sleep: 8, energy: 3, rested: 4 });
  });
});

describe('sleep stats', () => {
  it('need at least three nights', () => {
    const d = emptyData();
    d.days['2026-10-05'] = { sleep: 6 };
    d.days['2026-10-06'] = { sleep: 8 };
    expect(sleepStats(d, '2026-10-05', '2026-10-11')).toBeNull();
    d.days['2026-10-07'] = { sleep: 7 };
    expect(sleepStats(d, '2026-10-05', '2026-10-11')).toEqual({ avg: 7, nights: 3 });
  });
});

describe('coach and sleep', () => {
  it('suggests a lighter session after a short night before a planned one, and not after a good night', () => {
    const d = emptyData();
    d.days[FRI] = { sleep: 5 };
    expect(dailyNudges(d, FRI).some((n) => n.id === 'sleep-low')).toBe(true);
    d.days[FRI] = { sleep: 8 };
    expect(dailyNudges(d, FRI).some((n) => n.id === 'sleep-low')).toBe(false);
    d.days[FRI] = {};
    expect(dailyNudges(d, FRI).some((n) => n.id === 'sleep-low')).toBe(false);
  });

  it('mentions low or healthy sleep in the weekly review', () => {
    const low = emptyData();
    for (const [i, h] of [5, 6, 5.5, 6].entries()) low.days[`2026-10-0${5 + i}`] = { sleep: h };
    expect(weeklyReview(low, MON, '2026-10-11').open.join(' ')).toMatch(/Sleep averaged 5\.6 hours/);
    const good = emptyData();
    for (const [i, h] of [7, 8, 7.5].entries()) good.days[`2026-10-0${5 + i}`] = { sleep: h };
    expect(weeklyReview(good, MON, '2026-10-11').wins.join(' ')).toMatch(/Sleep averaged 7\.5 hours/);
  });
});
