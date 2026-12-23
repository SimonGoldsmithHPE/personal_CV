import type { RefObject } from "react";
import type { LayerId } from "@/content/site";

/**
 * Everything about the rack that scrolling can change.
 *
 * The scroll timeline writes to one shared Pose, and the 3D scene reads it each time it draws.
 * Keeping it outside React means scrolling never triggers a re-render.
 */
export type Pose = {
  /** Turn and tilt of the whole rack, in radians. */
  yaw: number;
  pitch: number;
  scale: number;
  /** Height within the rack that sits at the centre of the picture. */
  centre: number;
  /** Shift of the finished picture: right and up are positive. */
  shift: number;
  lift: number;
  /** 0 is closed, 1 is swung open. */
  door: number;
  /** 0 is a solid case, 1 has dissolved completely. */
  shell: number;
  /** Brightness of the dark interior behind the door: 1 hides the equipment, 0 reveals it. */
  interior: number;
  /** 0 is stacked, 1 is separated. */
  spread: number;
  /** Paint on every layer at once: 0 is bare aluminium, 1 is in full fibre colour. */
  tint: number;
  /** Position of the light travelling along the cables. */
  pulse: number;
  /**
   * How far forward each layer has slid: 0 is in line, 1 is fully out and painted. Each layer
   * has its own object because GSAP reserves some names, including "data", and won't animate them directly.
   */
  focus: Record<LayerId, { out: number }>;
};

/** Passed to every part of the scene that moves. */
export type PoseProps = { pose: RefObject<Pose> };

export type Framing = "wide" | "narrow";

export const OPENING: Record<Framing, Omit<Pose, "focus">> = {
  wide: {
    yaw: -0.36, pitch: 0.05, scale: 0.9, centre: 0, shift: 0.1, lift: 0.08,
    door: 0, shell: 0, interior: 1, spread: 0, tint: 0, pulse: 0,
  },
  narrow: {
    yaw: -0.3, pitch: 0.04, scale: 1.3, centre: 0.62, shift: 0.08, lift: -0.36,
    door: 0, shell: 0, interior: 1, spread: 0, tint: 0, pulse: 0,
  },
};

export const createPose = (framing: Framing): Pose => ({
  ...OPENING[framing],
  focus: { ai: { out: 0 }, advisory: { out: 0 }, data: { out: 0 }, storage: { out: 0 }, systems: { out: 0 } },
});

/** Returns to the closed rack, ready for the scroll timeline to be built again. */
export function resetPose(pose: Pose, framing: Framing) {
  Object.assign(pose, OPENING[framing]);
  for (const layer of Object.values(pose.focus)) layer.out = 0;
}
