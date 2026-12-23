import { glide, settled, type Moving } from "@/lib/glide";

/** Radians turned for each pixel dragged. Dragging across the closed rack turns it half-way round. */
const DRAG = 0.0068;
/** How far it can be tipped by hand, away from the visitor and towards them. */
const TIP = { back: -0.24, forward: 0.5 };
/** How far it leans towards the mouse, in radians. */
const LEAN = { yaw: 0.24, pitch: 0.1 };
/** The fastest it can be sent spinning, in radians per second, and how quickly that dies away. */
const TOP_SPIN = 5;
const FRICTION = 2.2;
const FULL_TURN = Math.PI * 2;

/**
 * Lets a visitor turn the rack by hand, on top of wherever scrolling has put it.
 *
 * The rack has weight. It follows the pointer while it is held, keeps turning when it is let go,
 * and stays where it stops. Scrolling on brings it back to the front.
 */
export class Turntable {
  private readonly turn: Moving = { value: 0, speed: 0 };
  private readonly tip: Moving = { value: 0, speed: 0 };
  private readonly leanX: Moving = { value: 0, speed: 0 };
  private readonly leanY: Moving = { value: 0, speed: 0 };
  /** Where the mouse is in the window, from -1 to 1 in each direction. */
  private mouse = { x: 0, y: 0 };
  /** Where the pointer was last seen while holding the rack. */
  private held: { x: number; y: number } | null = null;
  /** Turned since the last frame, which gives the speed to let go with. */
  private dragged = 0;
  /** An angle to travel to, which may be home. Without one, the rack turns freely. */
  private goal: { angle: number; home: boolean } | null = null;

  /** What to add to the rack's own angle, in radians. */
  get yaw() {
    return this.turn.value + this.leanX.value * LEAN.yaw;
  }
  get pitch() {
    return this.tip.value + this.leanY.value * LEAN.pitch;
  }

  leanTo(x: number, y: number) {
    if (!this.held) this.mouse = { x, y };
  }

  grab(x: number, y: number) {
    this.held = { x, y };
    this.goal = null;
    this.dragged = 0;
  }

  drag(x: number, y: number) {
    if (!this.held) return;
    const turned = (x - this.held.x) * DRAG;
    this.turn.value += turned;
    this.dragged += turned;
    this.tip.value = Math.min(TIP.forward, Math.max(TIP.back, this.tip.value + (y - this.held.y) * DRAG * 0.6));
    this.held = { x, y };
  }

  release() {
    if (!this.held) return;
    this.held = null;
    this.turn.speed = Math.min(TOP_SPIN, Math.max(-TOP_SPIN, this.turn.speed));
  }

  /** Turns it by a set amount, for visitors who press a button instead of dragging. */
  turnBy(angle: number) {
    this.goal = { angle: (this.goal?.angle ?? this.turn.value) + angle, home: false };
  }

  /** Returns to the front by the shortest way round. */
  goHome() {
    if (!this.held) this.goal = { angle: Math.round(this.turn.value / FULL_TURN) * FULL_TURN, home: true };
  }

  /** Moves everything on by one frame. Returns false once the rack is at rest. */
  step(seconds: number): boolean {
    const { turn, tip, leanX, leanY, mouse, goal } = this;
    glide(leanX, mouse.x, 0.32, seconds);
    glide(leanY, mouse.y, 0.32, seconds);
    let moving = !settled(leanX, mouse.x) || !settled(leanY, mouse.y);

    if (this.held) {
      // Average over a few frames, so that one uneven movement doesn't decide how it spins.
      const share = 1 - Math.exp(-seconds / 0.05);
      turn.speed += (this.dragged / seconds - turn.speed) * share;
      this.dragged = 0;
      return true;
    }
    if (goal === null) {
      turn.value += turn.speed * seconds;
      turn.speed *= Math.exp(-FRICTION * seconds);
      moving ||= Math.abs(turn.speed) > 0.004;
    } else {
      glide(turn, goal.angle, 0.5, seconds);
      if (goal.home) glide(tip, 0, 0.5, seconds);
      if (!settled(turn, goal.angle) || (goal.home && !settled(tip, 0))) return true;
      turn.value = goal.home ? 0 : goal.angle;
      turn.speed = 0;
      this.goal = null;
    }
    return moving;
  }
}
