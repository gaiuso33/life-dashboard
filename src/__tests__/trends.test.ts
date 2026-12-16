import { describe, expect, it } from 'vitest';
import { sleepEnergyInsight, trendPeriods } from '../trends';
import { emptyData } from '../types';
import { addDays } from '../utils';

const TODAY = '2026-10-09'; // Friday

describe('trend periods', () => {
  it('gives weeks oldest first, ending with the current one, with averages and gaps', () => {
    const d = emptyData();
    d.days['2026-10-05'] = { energy: 4, sleep: 7 };
    d.days['2026-10-06'] = { energy: 3, sleep: 8 };
    const w = trendPeriods(d, TODAY, 'week', 3);
    expect(w.map((p) => p.from)).toEqual(['2026-09-21', '2026-09-28', '2026-10-05']);
    expect(w[2]).toMatchObject({ energy: 3.5, energyDays: 2, sleep: 7.5, sleepDays: 2 });
    expect(w[1].energy).toBeNull();
  });

  it('four-week blocks end with the current week and do not overlap', () => {
    const m = trendPeriods(emptyData(), TODAY, 'month', 2);
    expect(m[1].to).toBe('2026-10-11');
    expect(m[0].to).toBe(addDays(m[1].from, -1));
    expect(m[1].from).toBe('2026-09-14');
  });
});

describe('sleep and energy insight', () => {
  const fill = (long: number, short: number, eLong: number, eShort: number) => {
    const d = emptyData();
    let i = 0;
    for (let n = 0; n < long; n++) d.days[addDays(TODAY, -i++)] = { sleep: 8, energy: eLong };
    for (let n = 0; n < short; n++) d.days[addDays(TODAY, -i++)] = { sleep: 5, energy: eShort };
    return d;
  };
  it('stays silent with too little on either side', () => {
    expect(sleepEnergyInsight(fill(10, 3, 4, 2), TODAY)).toBeNull();
  });
  it('says sleep helps when the gap is clear, with counts and a caution', () => {
    const t = sleepEnergyInsight(fill(8, 6, 4, 2), TODAY)!.text;
    expect(t).toMatch(/4 out of 5 after 7\+ hours.*against 2 after less/);
    expect(t).toMatch(/8 days with 7\+ hours, 6 with less/);
    expect(t).toMatch(/not proof/);
  });
  it('says there is no clear difference when it is small', () => {
    expect(sleepEnergyInsight(fill(6, 6, 3.5, 3.5), TODAY)!.text).toMatch(/No clear difference/);
  });
});
