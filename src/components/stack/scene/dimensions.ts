import type { LayerId } from "@/content/site";

/** Scene units: 1 unit is roughly 25 cm of real equipment. */
export const RACK = { width: 2.3, height: 4.44, depth: 2.36 } as const;

/** The perforated area inside the margin must match DOOR_ASPECT in execution/prepare_photos.py. */
export const DOOR = {
  width: 2.3,
  height: 4.24,
  margin: 0.12,
  /** Distance between neighbouring holes. */
  pitch: 0.0232,
  /** How far the door stands in front of the equipment. */
  z: 1.36,
} as const;

export const UNIT = { width: 2.04, depth: 2.04 } as const;

/** Top to bottom, in the same order as `layers` in the content file. */
const HEIGHTS: [LayerId, number][] = [
  ["ai", 0.98],
  ["advisory", 0.42],
  ["data", 0.6],
  ["storage", 0.94],
  ["systems", 0.62],
];

const GAP_CLOSED = 0.07;
const GAP_OPEN = 1.02;

export type UnitPlacement = {
  id: LayerId;
  height: number;
  /** Centre height when stacked in the rack. */
  closedY: number;
  /** Centre height when the stack is separated. */
  openY: number;
};

function place(gap: number): number[] {
  const total = HEIGHTS.reduce((sum, [, height]) => sum + height, 0) + gap * (HEIGHTS.length - 1);
  let top = total / 2;
  return HEIGHTS.map(([, height]) => {
    const centre = top - height / 2;
    top -= height + gap;
    return centre;
  });
}

const closed = place(GAP_CLOSED);
const open = place(GAP_OPEN);

export const UNITS: UnitPlacement[] = HEIGHTS.map(([id, height], index) => ({
  id,
  height,
  closedY: closed[index] + 0.04,
  openY: open[index],
}));
