/** Reads a judge's time limit text ("2 초", "1.5 seconds", "1000 ms") as milliseconds. */
export function parseTimeLimit(text: string | null | undefined): number | null {
  if (!text) return null;
  const match = /(\d+(?:\.\d+)?)\s*(ms|밀리초|초|sec(?:onds?)?|s)(?![a-z])/i.exec(text);
  if (!match) return null;
  const value = Number(match[1]);
  const unit = match[2]!.toLowerCase();
  const ms = unit === "ms" || unit === "밀리초" ? value : value * 1000;
  return Number.isFinite(ms) && ms > 0 ? Math.round(ms) : null;
}
