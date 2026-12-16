import type { AppData, Goal, Habit } from './types';
import { MAX_HABITS } from './types';
import { addDays } from './utils';

/** Habits that are on, in the person's order, never more than the cap. */
export const activeHabits = (habits: Habit[]): Habit[] =>
  [...habits]
    .filter((h) => !h.archived)
    .sort((a, b) => a.order - b.order)
    .slice(0, MAX_HABITS);

export const archivedHabits = (habits: Habit[]): Habit[] => habits.filter((h) => h.archived);

export const goalPercent = (g: Goal) => Math.min(100, Math.round((g.progress / g.target) * 100));

/** Days a habit was done in the last `days` days up to and including today. */
export function habitDays(data: AppData, id: string, today: string, days: number): number {
  let n = 0;
  for (let i = 0; i < days; i++) if (data.days[addDays(today, -i)]?.habits?.includes(id)) n++;
  return n;
}
