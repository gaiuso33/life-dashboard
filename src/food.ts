import type { AppData } from "./types";
import { addDays } from "./utils";

export const WATER_TARGET = 8; // glasses of about 250 ml
export const PROTEIN_GRAMS = 25; // per portion

/** Daily protein goal in portions: about 1.6 g per kg of bodyweight, between 3 and 8 portions; 4 until a weigh-in exists. */
export function proteinTarget(data: AppData): number {
  const w = data.body[data.body.length - 1]?.weight;
  if (!w) return 4;
  return Math.min(8, Math.max(3, Math.round((w * 1.6) / PROTEIN_GRAMS)));
}

export interface FoodWeek {
  waterDays: number; // days with water logged
  waterAvg: number; // average glasses on those days
  proteinDays: number;
  proteinAvg: number;
}

/** Averages over the days something was logged, so a day left blank never counts as zero. */
export function foodStats(data: AppData, from: string, to: string): FoodWeek {
  let wd = 0,
    ws = 0,
    pd = 0,
    ps = 0;
  for (let d = from; d <= to; d = addDays(d, 1)) {
    const l = data.days[d];
    if (l?.water) {
      wd++;
      ws += l.water;
    }
    if (l?.protein) {
      pd++;
      ps += l.protein;
    }
  }
  const avg = (s: number, n: number) => (n ? Math.round((s / n) * 10) / 10 : 0);
  return {
    waterDays: wd,
    waterAvg: avg(ws, wd),
    proteinDays: pd,
    proteinAvg: avg(ps, pd),
  };
}
