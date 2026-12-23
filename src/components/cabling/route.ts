export type Point = { x: number; y: number };

/** The way a cable runs, as many short steps, so that any distance along it can be looked up. */
export class Route {
  readonly length: number;
  /** For drawing it in an SVG. */
  readonly path: string;
  /** How far along the cable each point is. */
  private readonly distances: number[] = [0];

  constructor(private readonly points: Point[]) {
    points.slice(1).forEach(({ x, y }, index) => {
      this.distances.push(this.distances[index] + Math.hypot(x - points[index].x, y - points[index].y));
    });
    this.length = this.distances[points.length - 1];
    this.path = `M${points.map(({ x, y }) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}`;
  }

  /** Where the end of the cable is, and which way it points in degrees, once this much is laid. */
  end(laid: number) {
    const after = Math.max(1, this.distances.findIndex((distance) => distance >= laid));
    const from = this.points[after - 1];
    const to = this.points[after];
    const share = (laid - this.distances[after - 1]) / (this.distances[after] - this.distances[after - 1]);
    return {
      x: from.x + (to.x - from.x) * share,
      y: from.y + (to.y - from.y) * share,
      angle: (Math.atan2(to.y - from.y, to.x - from.x) * 180) / Math.PI,
    };
  }

  /** How much to lay for the end to come down to this height. Every route only ever goes down. */
  lengthTo(y: number): number {
    const last = this.points.length - 1;
    if (y <= this.points[0].y) return 0;
    if (y >= this.points[last].y) return this.length;
    const after = this.points.findIndex((point) => point.y >= y);
    const from = this.points[after - 1];
    const share = (y - from.y) / (this.points[after].y - from.y);
    return this.distances[after - 1] + (this.distances[after] - this.distances[after - 1]) * share;
  }
}

const SWEEP_STEPS = 60;
const TURN_STEPS = 8;

/**
 * An S-shaped sweep, with the direction towards its right-hand side at every point.
 *
 * @param reach How far it holds its first and last direction, which decides how sharply it bends.
 */
function sweep(from: Point, to: Point, reach: Point): { at: Point; right: Point }[] {
  const corners = [from, { x: from.x + reach.x, y: from.y + reach.y }, { x: to.x - reach.x, y: to.y - reach.y }, to];
  const blend = (weights: number[], points: Point[]): Point => ({
    x: weights.reduce((sum, weight, i) => sum + weight * points[i].x, 0),
    y: weights.reduce((sum, weight, i) => sum + weight * points[i].y, 0),
  });
  const legs = corners.slice(1).map((corner, i) => ({ x: corner.x - corners[i].x, y: corner.y - corners[i].y }));
  return Array.from({ length: SWEEP_STEPS + 1 }, (_, step) => {
    const t = step / SWEEP_STEPS;
    const u = 1 - t;
    const along = blend([u * u, 2 * u * t, t * t], legs);
    const size = Math.hypot(along.x, along.y);
    return {
      at: blend([u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t], corners),
      right: { x: along.y / size, y: -along.x / size },
    };
  });
}

/** Lines up a cable beside others along the same sweep. */
const beside = (centre: ReturnType<typeof sweep>, offset: number): Point[] =>
  centre.map(({ at, right }) => ({ x: at.x + right.x * offset, y: at.y + right.y * offset }));

type Plan = {
  /** Where the cables begin, out of sight behind the rack, and where they come out from under it. */
  hidden: number;
  from: Point;
  /** The height by which they have reached the margin of the page. */
  settled: number;
  /** Where each cable ends, from the top of the page to the bottom. */
  ports: Point[];
  /** The lane closest to the text, and the distance from each lane to the next. */
  lane: number;
  pitch: number;
  /** Radius of the turn out of the margin and into a port. */
  turn: number;
};

/**
 * Plans one route for each port. The cables run side by side like a ribbon, and never cross: the
 * one closest to the text leaves first.
 */
export function planRoutes({ hidden, from, settled, ports, lane, pitch, turn }: Plan): Route[] {
  const middle = (ports.length - 1) / 2;
  const centre = sweep(from, { x: lane - middle * pitch, y: settled }, { x: 0, y: (settled - from.y) * 0.62 });
  return ports.map((port, index) => {
    const offset = (middle - index) * pitch;
    const x = lane - index * pitch;
    return new Route([
      { x: from.x + offset, y: hidden },
      ...beside(centre, offset),
      ...Array.from({ length: TURN_STEPS + 1 }, (_, step) => {
        const angle = (Math.PI / 2) * (step / TURN_STEPS);
        return { x: x + turn * (1 - Math.cos(angle)), y: port.y - turn * (1 - Math.sin(angle)) };
      }),
      port,
    ]);
  });
}

/** Without room in the margin, the cables only sweep across the page: in from the right, and out on the left. */
export function planCrossing({ from, to, count, pitch }: { from: Point; to: Point; count: number; pitch: number }): Route[] {
  const centre = sweep(from, to, { x: (to.x - from.x) * 0.55, y: 0 });
  return Array.from({ length: count }, (_, index) => new Route(beside(centre, ((count - 1) / 2 - index) * pitch)));
}
