import { finishedSessionOn } from './derive';
import type { AppData } from './types';
import { addDays, mondayOf } from './utils';

export type TrendSpan = 'week' | 'month';

export interface TrendPeriod {
  label: string; // the first day, as a date key
  from: string;
  to: string;
  energy: number | null; // average of 1 to 5, or null when nothing was logged
  energyDays: number;
  sleep: number | null; // average hours
  sleepDays: number;
  sessions: number;
}

const avg = (xs: number[]) => (xs.length ? Math.round((xs.reduce((a, b) => a + b, 0) / xs.length) * 10) / 10 : null);

function periodOf(data: AppData, from: string, to: string): TrendPeriod {
  const energy: number[] = [];
  const sleep: number[] = [];
  let sessions = 0;
  for (let d = from; d <= to; d = addDays(d, 1)) {
    const log = data.days[d];
    if (log?.energy != null) energy.push(log.energy);
    if (log?.sleep != null) sleep.push(log.sleep);
    if (finishedSessionOn(data, d)) sessions++;
  }
  return { label: from, from, to, energy: avg(energy), energyDays: energy.length, sleep: avg(sleep), sleepDays: sleep.length, sessions };
}

/** The last `count` weeks (Monday to Sunday) or 4-week blocks ending with the current week, oldest first. */
export function trendPeriods(data: AppData, today: string, span: TrendSpan, count: number): TrendPeriod[] {
  const thisMonday = mondayOf(today);
  const len = span === 'week' ? 7 : 28;
  const out: TrendPeriod[] = [];
  for (let i = count - 1; i >= 0; i--) {
    const from = addDays(thisMonday, -len * i - (span === 'month' ? 21 : 0));
    out.push(periodOf(data, from, addDays(from, len - 1)));
  }
  return out;
}

export interface Insight {
  text: string;
}

/**
 * Compares energy on days after 7 or more hours of sleep with days after less, over the last 8 weeks.
 * Needs at least 5 days on each side, and says plainly that it is a pattern and not proof.
 */
export function sleepEnergyInsight(data: AppData, today: string): Insight | null {
  const long: number[] = [];
  const short: number[] = [];
  for (let d = addDays(today, -55); d <= today; d = addDays(d, 1)) {
    const log = data.days[d];
    if (log?.energy == null || log.sleep == null) continue;
    (log.sleep >= 7 ? long : short).push(log.energy);
  }
  if (long.length < 5 || short.length < 5) return null;
  const a = avg(long)!;
  const b = avg(short)!;
  const gap = Math.round((a - b) * 10) / 10;
  const counts = `${long.length} days with 7+ hours, ${short.length} with less`;
  if (Math.abs(gap) < 0.4) return { text: `Energy averaged ${a} after 7+ hours of sleep and ${b} after less (${counts}). No clear difference yet.` };
  if (gap > 0) return { text: `Energy averaged ${a} out of 5 after 7+ hours of sleep against ${b} after less (${counts}). Sleep looks like it helps you, though this is a pattern in your own logs, not proof.` };
  return { text: `Energy averaged ${a} after 7+ hours of sleep and ${b} after less (${counts}). Sleep does not seem to be what drives your energy right now.` };
}
