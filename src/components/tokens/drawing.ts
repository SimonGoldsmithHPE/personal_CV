/** The same view as the rack: turned a little to one side, and seen from slightly above. */
const TURN = -0.56;
const TILT = 0.46;

/** Where one step to the right, and one step nearer, end up on screen. */
const RIGHT = { x: Math.cos(TURN), y: -Math.sin(TURN) * Math.sin(TILT) };
const NEAR = { x: Math.sin(TURN), y: Math.cos(TURN) * Math.sin(TILT) };

/** Lays text flat on the top of a layer, for use in an SVG matrix. */
const FLAT = [RIGHT.x, RIGHT.y, NEAR.x, NEAR.y].map((n) => n.toFixed(4)).join(" ");

/** The picture is drawn in these units, whatever size it is shown at. */
export const VIEW = { width: 720, height: 540 };
export const MOST_LAYERS = 12;

/** Sides of every layer, and the height of today’s bill. */
const SIDE = 216;
const TODAY = 126;
/** Where each stack stands: the middle of its base. */
const GROUND = 452;
const TODAY_X = 174;
const LATER_X = 540;
/** A new layer arrives from this far above. */
const DROP = 120;

export type Layer = {
  /** The three faces that can be seen, as SVG paths. */
  top: string;
  near: string;
  side: string;
  /** Lays a label on the top face. */
  label: string;
  opacity: number;
};
export type Picture = { today: Layer; later: Layer[]; /** Today’s height, marked around the second stack. */ level: string };

/** Finds the corners of a square seen from this angle. -1 and 1 are its edges. */
function square(x: number, y: number, size: number) {
  return (right: number, near: number, down = 0) => {
    const across = x + ((RIGHT.x * right + NEAR.x * near) * size) / 2;
    const along = y + ((RIGHT.y * right + NEAR.y * near) * size) / 2 + down;
    return `${across.toFixed(1)} ${along.toFixed(1)}`;
  };
}

function layer(x: number, y: number, zoom: number, depth: number, opacity = 1): Layer {
  const corner = square(x, y, SIDE * zoom);
  return {
    top: `M${corner(-1, -1)}L${corner(1, -1)}L${corner(1, 1)}L${corner(-1, 1)}Z`,
    near: `M${corner(-1, 1)}L${corner(1, 1)}L${corner(1, 1, depth)}L${corner(-1, 1, depth)}Z`,
    side: `M${corner(1, 1)}L${corner(1, -1)}L${corner(1, -1, depth)}L${corner(1, 1, depth)}Z`,
    label: `translate(${x} ${y.toFixed(1)}) matrix(${FLAT} 0 0) scale(${zoom.toFixed(3)})`,
    opacity,
  };
}

/**
 * Works out the whole picture.
 *
 * A layer is as thick as the price, and there is one layer for each time today’s usage fits into
 * the new usage. So the height of the stack is price times usage, which is the bill.
 *
 * @param price The price compared with today’s: 1 is the same, 0.25 is a quarter.
 * @param times Usage compared with today’s. Between two whole numbers, a layer is on its way in.
 */
export function arrange(price: number, times: number): Picture {
  // Step back from tall stacks, as the rack does, so that both always fit in the picture.
  const furthestBack = ((RIGHT.y + NEAR.y) * SIDE) / 2;
  const zoom = Math.min(1, (GROUND - 6) / (Math.max(1, price * times) * TODAY + furthestBack));
  const thickness = TODAY * price * zoom;
  // The gap between layers is taken out of the layer, so the height of the stack stays true.
  const gap = Math.min(3.5, thickness * 0.2);

  const mark = square(LATER_X, GROUND - TODAY * zoom, SIDE * zoom * 1.015);
  return {
    today: layer(TODAY_X, GROUND - TODAY * zoom, zoom, TODAY * zoom),
    later: Array.from({ length: MOST_LAYERS }, (_, index) => {
      const arrived = Math.min(1, Math.max(0, times - index));
      const above = (1 - arrived) ** 2 * DROP * zoom;
      const y = GROUND - thickness * (index + 1) - above;
      return layer(LATER_X, y, zoom, thickness - (index === 0 ? 0 : gap), Math.min(1, arrived * 3));
    }),
    level: `M${mark(-1, 1)}L${mark(1, 1)}L${mark(1, -1)}`,
  };
}

/** Soft shadows on the ground, as centres and radii. */
export const SHADOWS = [TODAY_X, LATER_X].map((x) => ({ x, y: GROUND + 6, across: SIDE * 0.86, along: SIDE * 0.4 }));
