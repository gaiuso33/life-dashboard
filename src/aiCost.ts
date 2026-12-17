import { SYSTEM_PROMPT, weeklyReviewPrompt } from "./ai";
import type { ProviderId } from "./ai";

/** Roughly four characters to a token for English and numbers. Real counts differ by model, so this is only an estimate. */
export const estimateTokens = (text: string) => Math.ceil(text.length / 4);

/** Output limits the app asks for: a chat answer is capped at 700 tokens, a written review at 800. */
export const CHAT_OUT_TOKENS = 700;
export const REVIEW_OUT_TOKENS = 800;

export interface Prices {
  input: number; // per million tokens, in whatever currency the person entered
  output: number;
}

const slot = (p: ProviderId) => `life-dashboard:ai-price:${p}`;

/** Prices are typed in by the person from their provider's page and kept on this device only, like the key. */
export function loadPrices(provider: ProviderId): Prices | null {
  try {
    const raw = window.localStorage.getItem(slot(provider));
    if (!raw) return null;
    const p = JSON.parse(raw) as Partial<Prices>;
    return typeof p.input === "number" &&
      typeof p.output === "number" &&
      p.input >= 0 &&
      p.output >= 0
      ? { input: p.input, output: p.output }
      : null;
  } catch {
    return null;
  }
}

export function savePrices(provider: ProviderId, prices: Prices | null): void {
  try {
    if (prices)
      window.localStorage.setItem(slot(provider), JSON.stringify(prices));
    else window.localStorage.removeItem(slot(provider));
  } catch {
    /* storage unavailable: the estimate just isn't remembered */
  }
}

export const costOf = (inputTokens: number, outputTokens: number, p: Prices) =>
  (inputTokens * p.input + outputTokens * p.output) / 1_000_000;

/** What a message would carry, from the real text the app builds: the summary of numbers, the instructions, and a typical question or review. */
export function messageSizes(
  summaryJson: string,
  reviewText: string,
  own: string,
) {
  const system = SYSTEM_PROMPT.length + summaryJson.length + 60;
  const chat = estimateTokens(String("x").repeat(system + 120));
  const review = estimateTokens(
    String("x").repeat(system + weeklyReviewPrompt(reviewText, own).length),
  );
  return { chatIn: chat, reviewIn: review };
}

/** Three significant figures, never scientific notation, "less than 0.0001" for tiny amounts. */
export function fmtCost(n: number): string {
  if (n === 0) return "0";
  if (n < 0.0001) return "less than 0.0001";
  const digits = n >= 1 ? 2 : n >= 0.01 ? 3 : 4;
  return n.toFixed(digits);
}

export const MODEL_NOTE =
  "The coach asks short questions about numbers and writes short plans, so a small, cheap model is usually enough. Larger models cost several times more per message and mostly add polish. Start with the default or the smallest model your provider offers, and move up only if the answers disappoint.";
