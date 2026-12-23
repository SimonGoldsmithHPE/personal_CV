import { BoxGeometry, CylinderGeometry, TorusGeometry, type BufferGeometry } from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import type { LayerId } from "@/content/site";
import { UNIT } from "./dimensions";

/**
 * The five pieces of equipment, modelled in code so there is no 3D file to download.
 *
 * Each one is merged into four meshes, one per material, which keeps the number of draw
 * calls low: the painted body, bare metal parts, dark recesses, and parts in the layer's
 * fibre colour.
 */
export type EquipmentGeometry = {
  body: BufferGeometry;
  metal: BufferGeometry;
  dark: BufferGeometry;
  accent: BufferGeometry;
  /** Space for the year printed on the lid: width, depth and distance from the centre. */
  label: { width: number; depth: number; z: number };
};

const FRONT = UNIT.depth / 2;
const REAR = -FRONT;

/** Collects simple shapes, then joins them into a single geometry. */
class Parts {
  private readonly shapes: BufferGeometry[] = [];

  box(size: [number, number, number], at: [number, number, number]) {
    const shape = new BoxGeometry(...size).toNonIndexed();
    shape.translate(...at);
    this.shapes.push(shape);
    return this;
  }

  /** A thin ring facing forwards, used for fan guards. */
  ring(radius: number, at: [number, number, number]) {
    const shape = new TorusGeometry(radius, 0.008, 4, 24).toNonIndexed();
    shape.translate(...at);
    this.shapes.push(shape);
    return this;
  }

  /** A disc facing forwards, used for fans. */
  disc(radius: number, depth: number, at: [number, number, number]) {
    const shape = new CylinderGeometry(radius, radius, depth, 28).toNonIndexed();
    shape.rotateX(Math.PI / 2);
    shape.translate(...at);
    this.shapes.push(shape);
    return this;
  }

  join(): BufferGeometry {
    const joined = mergeGeometries(this.shapes);
    this.shapes.forEach((shape) => shape.dispose());
    if (!joined) throw new Error("Equipment parts could not be merged");
    return joined;
  }
}

const range = (count: number) => Array.from({ length: count }, (_, index) => index);

type Materials = { metal: Parts; dark: Parts; accent: Parts };
type Detail = (parts: Materials, height: number) => void;

/** GPU server: eight accelerator modules at the front, heat sinks on top. */
const gpuServer: Detail = ({ metal, dark, accent }, height) => {
  for (const k of range(8)) {
    const x = -0.864 + k * 0.247;
    metal.box([0.222, height - 0.2, 0.05], [x, 0.03, FRONT + 0.012]);
    for (const slot of [-0.058, 0, 0.058]) {
      dark.box([0.032, height - 0.46, 0.02], [x + slot, -0.05, FRONT + 0.034]);
    }
    accent.box([0.15, 0.052, 0.045], [x, height / 2 - 0.125, FRONT + 0.034]);
  }
  accent.box([1.95, 0.026, 0.02], [0, -height / 2 + 0.045, FRONT + 0.004]);
  for (const bank of [-0.48, 0.48]) {
    dark.box([0.86, 0.02, 0.72], [bank, height / 2 - 0.004, -0.55]);
    for (const fin of range(20)) {
      metal.box([0.014, 0.075, 0.68], [bank - 0.399 + fin * 0.042, height / 2 + 0.036, -0.55]);
    }
  }
};

/** Network switch: two rows of ports, some with cables plugged in. */
const networkSwitch: Detail = ({ metal, dark, accent }, height) => {
  metal.box([1.98, height - 0.08, 0.03], [0, 0, FRONT + 0.006]);
  const plugged = new Set([1, 2, 5, 8, 9, 13, 16, 19, 22, 23, 27, 30]);
  for (const row of [0, 1]) {
    for (const k of range(16)) {
      const x = -0.9 + k * 0.094;
      const y = 0.066 - row * 0.132;
      dark.box([0.074, 0.078, 0.02], [x, y, FRONT + 0.018]);
      if (plugged.has(row * 16 + k)) accent.box([0.05, 0.05, 0.1], [x, y, FRONT + 0.062]);
    }
  }
  for (const k of range(3)) {
    dark.box([0.12, 0.1, 0.02], [0.655 + k * 0.15, 0.05, FRONT + 0.018]);
    accent.box([0.12, 0.016, 0.02], [0.655 + k * 0.15, -0.055, FRONT + 0.02]);
  }
};

/** Flash storage node: twenty slim drives standing side by side. */
const flashNode: Detail = ({ metal, dark, accent }, height) => {
  for (const k of range(20)) {
    const x = -0.931 + k * 0.098;
    metal.box([0.083, height - 0.12, 0.045], [x, 0, FRONT + 0.014]);
    dark.box([0.043, height * 0.4, 0.012], [x, 0.075, FRONT + 0.034]);
    accent.box([0.083, 0.055, 0.035], [x, -height / 2 + 0.135, FRONT + 0.034]);
  }
};

/** Drive shelf: twelve large drives with release levers. */
const driveShelf: Detail = ({ metal, dark, accent }, height) => {
  const rows = 3;
  const pitch = (height - 0.08) / rows;
  for (const row of range(rows)) {
    for (const column of range(4)) {
      const x = -0.747 + column * 0.498;
      const y = height / 2 - 0.04 - pitch * (row + 0.5);
      metal.box([0.474, pitch - 0.03, 0.05], [x, y, FRONT + 0.014]);
      for (const slot of range(5)) {
        dark.box([0.3, 0.018, 0.012], [x - 0.05, y + 0.076 - slot * 0.038, FRONT + 0.038]);
      }
      accent.box([0.036, pitch - 0.085, 0.045], [x + 0.186, y, FRONT + 0.04]);
    }
  }
};

/** General-purpose server: a wide grille and two power supplies. */
const server: Detail = ({ metal, dark, accent }, height) => {
  dark.box([1.24, height - 0.14, 0.02], [-0.36, 0, FRONT + 0.006]);
  for (const slat of range(8)) {
    metal.box([1.24, 0.016, 0.045], [-0.36, height / 2 - 0.12 - slat * 0.054, FRONT + 0.016]);
  }
  for (const k of [0, 1]) {
    const x = 0.475 + k * 0.38;
    metal.box([0.35, height - 0.14, 0.045], [x, 0, FRONT + 0.014]);
    dark.disc(0.125, 0.016, [x, 0.05, FRONT + 0.036]);
    metal.disc(0.045, 0.02, [x, 0.05, FRONT + 0.04]);
    accent.box([0.24, 0.04, 0.05], [x, -height / 2 + 0.125, FRONT + 0.04]);
  }
  accent.box([0.04, height - 0.2, 0.06], [-0.985, 0, FRONT + 0.034]);
};

/** The back of every unit: guarded fans, and two power supplies with handles in the fibre colour. */
const rear: Detail = ({ metal, dark, accent }, height) => {
  metal.box([1.96, height - 0.06, 0.03], [0, 0, REAR - 0.006]);

  const rows = height > 0.8 ? 2 : 1;
  const size = (height - 0.12) / rows;
  const across = Math.floor(1.22 / size);
  const pitch = 1.22 / across;
  for (const row of range(rows)) {
    for (const column of range(across)) {
      const x = 0.94 - pitch * (column + 0.5);
      const y = height / 2 - 0.06 - size * (row + 0.5);
      dark.disc(size * 0.44, 0.02, [x, y, REAR - 0.018]);
      metal.ring(size * 0.4, [x, y, REAR - 0.034]).ring(size * 0.26, [x, y, REAR - 0.034]);
      metal.disc(size * 0.12, 0.03, [x, y, REAR - 0.03]);
    }
  }

  for (const k of [0, 1]) {
    const x = -0.47 - k * 0.32;
    dark.box([0.285, height - 0.12, 0.02], [x, 0, REAR - 0.018]);
    for (const slot of range(Math.floor((height - 0.24) / 0.05))) {
      metal.box([0.15, 0.014, 0.012], [x - 0.04, height / 2 - 0.12 - slot * 0.05, REAR - 0.032]);
    }
    accent.box([0.034, height - 0.2, 0.07], [x + 0.1, 0, REAR - 0.05]);
  }
};

const DETAILS: Record<LayerId, Detail> = {
  ai: gpuServer,
  advisory: networkSwitch,
  data: flashNode,
  storage: driveShelf,
  systems: server,
};

export function createEquipment(id: LayerId, height: number): EquipmentGeometry {
  const metal = new Parts();
  const dark = new Parts();
  const accent = new Parts();

  DETAILS[id]({ metal, dark, accent }, height);
  rear({ metal, dark, accent }, height);

  // Mounting ears on both sides, with a screw in each.
  for (const side of [-1, 1]) {
    metal.box([0.075, height - 0.05, 0.028], [side * 1.045, 0, FRONT - 0.02]);
    dark.disc(0.016, 0.01, [side * 1.05, height / 2 - 0.1, FRONT - 0.003]);
    dark.disc(0.016, 0.01, [side * 1.05, -height / 2 + 0.1, FRONT - 0.003]);
  }

  return {
    body: new RoundedBoxGeometry(UNIT.width, height, UNIT.depth, 3, 0.028),
    metal: metal.join(),
    dark: dark.join(),
    accent: accent.join(),
    label:
      id === "ai"
        ? { width: 1.78, depth: 0.74, z: 0.42 }
        : { width: 1.86, depth: 0.78, z: 0.28 },
  };
}
