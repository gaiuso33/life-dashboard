import type { AppData, Reflection } from './types';
import { addDays } from './utils';

export const reflectionFor = (data: AppData, monday: string): Reflection | undefined => data.advisor.reflections.find((r) => r.week === monday);

/** What the person wrote for a week, plus the change they set the week before, as plain lines for the AI prompt. Empty when they wrote nothing. */
export function ownWords(data: AppData, monday: string): string {
  const now = reflectionFor(data, monday);
  const before = reflectionFor(data, addDays(monday, -7));
  const lines: string[] = [];
  if (before?.change) lines.push(`Last week I said I would change: ${before.change}`);
  if (now?.well) lines.push(`This week went well: ${now.well}`);
  if (now?.change) lines.push(`I want to change: ${now.change}`);
  return lines.join('\n');
}
