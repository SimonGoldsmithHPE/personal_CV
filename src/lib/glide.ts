/** A number on the move, and its speed per second. */
export type Moving = { value: number; speed: number };

/**
 * Moves a number towards a goal like a weight on a soft spring. However suddenly the goal jumps,
 * it picks up speed gently, slows down gently and doesn't bounce.
 *
 * @param softness Roughly how many seconds it trails behind a goal that keeps moving.
 * @param limit    The fastest it may travel, per second.
 */
export function glide(moving: Moving, goal: number, softness: number, seconds: number, limit = Infinity) {
  const stiffness = 2 / softness;
  const reach = limit * softness;
  const gap = Math.min(reach, Math.max(-reach, moving.value - goal));
  const push = (moving.speed + stiffness * gap) * seconds;
  const decay = Math.exp(-stiffness * seconds);
  moving.value += (gap + push) * decay - gap;
  moving.speed = (moving.speed - stiffness * push) * decay;
}

/**
 * Seconds since the last frame. After a pause it counts as a short one, so that nothing leaps. The
 * first can even be negative, because a busy page starts its frame before the clock is read.
 */
export const secondsSince = (last: number, now: number) => Math.min(Math.max(now - last, 0), 40) / 1000;

/** Whether it has arrived and stopped, as far as anyone could see. */
export const settled = ({ value, speed }: Moving, goal: number) =>
  Math.abs(value - goal) < 0.0005 && Math.abs(speed) < 0.002;
