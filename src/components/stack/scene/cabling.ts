import {
  CanvasTexture,
  CatmullRomCurve3,
  Float32BufferAttribute,
  RepeatWrapping,
  SRGBColorSpace,
  TubeGeometry,
  Vector3,
  type BufferGeometry,
} from "three";
import type { LayerId } from "@/content/site";
import { FIBRE, METAL } from "../palette";
import { DOOR, UNITS } from "./dimensions";

type Cable = {
  colour: LayerId;
  /** Horizontal position at five heights, from the top of the rack to the bottom. */
  sweep: [number, number, number, number, number];
  /** Distance in front of the equipment. */
  z: number;
};

/** The sweeps keep to both sides of the door, so they frame the face instead of crossing it. */
const CABLES: Cable[] = [
  { colour: "ai", sweep: [-0.7, -0.84, -0.94, -0.72, -0.56], z: 1.2 },
  { colour: "advisory", sweep: [-0.97, -0.76, -0.82, -0.96, -0.84], z: 1.25 },
  { colour: "systems", sweep: [-0.84, -0.96, -0.76, -0.84, -0.42], z: 1.22 },
  { colour: "data", sweep: [0.95, 0.77, 0.9, 0.84, 0.6], z: 1.21 },
  { colour: "storage", sweep: [0.74, 0.9, 0.79, 0.64, 0.9], z: 1.25 },
  { colour: "ai", sweep: [0.83, 0.97, 0.96, 0.76, 0.46], z: 1.18 },
  { colour: "advisory", sweep: [0.98, 0.85, 0.74, 0.95, 0.74], z: 1.23 },
];

const HEIGHTS = [2.1, 1.05, 0, -1.05, -2.13];
const SEGMENTS = 130;

/**
 * The path of a cable once the stack has separated. It leaves the side of the top unit, is
 * gathered in at every unit it passes and bows outwards in the gaps, then enters the bottom unit.
 */
function looseRun(direction: number, order: number): Vector3[] {
  const z = (direction < 0 ? 0.74 : 0.34) - order * 0.17;
  const hug = 1.06 + order * 0.012;
  const at = (x: number, y: number, depth = z) => new Vector3(direction * x, y, depth);
  const top = UNITS[0];
  const bottom = UNITS[UNITS.length - 1];

  const points = [at(0.94, top.openY + 0.12 - order * 0.05), at(1.13, top.openY + 0.05 - order * 0.05)];
  UNITS.forEach((unit, i) => {
    const next = UNITS[i + 1];
    if (!next) return;
    const lower = unit.openY - unit.height / 2;
    const upper = next.openY + next.height / 2;
    const bow = 0.09 + 0.06 * ((order * 5 + i * 3) % 4);
    const drift = 0.09 * (((order * 3 + i * 2) % 3) - 1);
    points.push(at(hug, lower + 0.06), at(1.06 + bow, (lower + upper) / 2, z + drift), at(hug, upper - 0.06));
  });
  points.push(at(1.13, bottom.openY + 0.08 - order * 0.04), at(0.94, bottom.openY - order * 0.04));
  return points;
}

/**
 * Each cable has two shapes: sweeping past behind the closed door, and running down the side of
 * the separated equipment. The second is stored as a morph target, so the graphics
 * chip blends between them.
 */
export function createCables(): { colour: LayerId; geometry: BufferGeometry }[] {
  const runs = { left: 0, right: 0 };
  return CABLES.map(({ colour, sweep, z }) => {
    const side = sweep[1] < 0 ? "left" : "right";
    const direction = side === "left" ? -1 : 1;
    const order = runs[side];
    runs[side] += 1;

    const closed = new CatmullRomCurve3(HEIGHTS.map((y, i) => new Vector3(sweep[i], y, z)));
    const separated = new CatmullRomCurve3(looseRun(direction, order), false, "centripetal");

    const geometry = new TubeGeometry(closed, SEGMENTS, 0.026, 10);
    const target = new TubeGeometry(separated, SEGMENTS, 0.021, 10);
    for (const name of ["position", "normal"] as const) {
      const from = geometry.attributes[name].array;
      const to = target.attributes[name].array;
      const change = new Float32Array(from.length);
      for (let i = 0; i < from.length; i += 1) change[i] = to[i] - from[i];
      geometry.morphAttributes[name] = [new Float32BufferAttribute(change, 3)];
    }
    geometry.morphTargetsRelative = true;
    target.dispose();
    return { colour, geometry };
  });
}

/** Soft coloured light that the cables throw on the dark interior behind the door. */
export function createInteriorGlow(): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = Math.round((256 * DOOR.height) / DOOR.width);
  const context = canvas.getContext("2d")!;
  context.fillStyle = METAL.interior;
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.globalCompositeOperation = "lighter";
  context.lineCap = "round";

  const toX = (x: number) => (x / DOOR.width + 0.5) * canvas.width;
  const toY = (y: number) => (0.5 - y / DOOR.height) * canvas.height;
  for (const { colour, sweep } of CABLES) {
    const curve = new CatmullRomCurve3(HEIGHTS.map((y, i) => new Vector3(sweep[i], y, 0)));
    context.strokeStyle = context.shadowColor = FIBRE[colour];
    // Only the blurred shadow is wanted, so the line that casts it is drawn off the canvas.
    // (Safari has no blur filter for canvas.)
    context.shadowOffsetX = canvas.width * 2;
    for (const [blur, width, alpha] of [[56, 18, 0.3], [22, 10, 0.34]]) {
      context.globalAlpha = alpha;
      context.shadowBlur = blur;
      context.lineWidth = width;
      context.beginPath();
      curve.getPoints(60).forEach(({ x, y }, i) => {
        const at = [toX(x) - canvas.width * 2, toY(y)] as const;
        if (i === 0) context.moveTo(...at);
        else context.lineTo(...at);
      });
      context.stroke();
    }
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

/** A strip with a few bright bands. Sliding it along a cable makes light appear to travel. */
export function createPulseTexture(): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 1;
  const context = canvas.getContext("2d")!;
  const gradient = context.createLinearGradient(0, 0, 512, 0);
  const rest = "#5a5a5a";
  gradient.addColorStop(0, rest);
  for (const centre of [0.18, 0.55, 0.86]) {
    gradient.addColorStop(centre - 0.07, rest);
    gradient.addColorStop(centre, "#ffffff");
    gradient.addColorStop(centre + 0.015, rest);
  }
  gradient.addColorStop(1, rest);
  context.fillStyle = gradient;
  context.fillRect(0, 0, 512, 1);
  const texture = new CanvasTexture(canvas);
  // The strip repeats, so light can keep travelling for as long as the page is scrolled.
  texture.wrapS = RepeatWrapping;
  return texture;
}
