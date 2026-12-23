import "server-only";

const PERIOD = 10 * 60 * 1000;
/** Messages accepted in one period: from one visitor, and from everyone together. */
const PER_VISITOR = 3;
const IN_TOTAL = 20;

/** When recent messages arrived, for each visitor. Kept in memory only, and forgotten after one period. */
const recent = new Map<string, number[]>();

/**
 * Whether to accept one more message. This slows down anyone flooding the form. Each server
 * counts on its own, so it is a brake and not a guarantee.
 */
export function accept(visitor: string, now = Date.now()): boolean {
  let total = 0;
  for (const [each, times] of recent) {
    const current = times.filter((time) => now - time < PERIOD);
    if (current.length) recent.set(each, current);
    else recent.delete(each);
    total += current.length;
  }
  const own = recent.get(visitor) ?? [];
  if (own.length >= PER_VISITOR || total >= IN_TOTAL) return false;
  recent.set(visitor, [...own, now]);
  return true;
}
