import { useFrame, useLoader } from "@react-three/fiber";
import { useCallback, useMemo, useRef } from "react";
import {
  BoxGeometry,
  LinearFilter,
  MathUtils,
  TextureLoader,
  type Group,
  type MeshBasicMaterial,
  type MeshStandardMaterial,
} from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { METAL } from "../palette";
import type { PoseProps } from "../pose";
import { createInteriorGlow } from "./cabling";
import { DOOR, RACK } from "./dimensions";
import { PerforatedMaterial } from "./perforated";

const HALF_WIDTH = RACK.width / 2;
const FRONT = DOOR.z - 0.03;
const BACK = FRONT - RACK.depth - 0.08;
const DEPTH = FRONT - BACK;
const MIDDLE = (FRONT + BACK) / 2;
const SIDES = [-1, 1] as const;

/** The two sides and the back. Each is a perforated sheet in front of a dark lining. */
const PANELS: { width: number; turn: number; position: [number, number, number] }[] = [
  { width: DEPTH, turn: -Math.PI / 2, position: [-HALF_WIDTH, 0, MIDDLE] },
  { width: DEPTH, turn: Math.PI / 2, position: [HALF_WIDTH, 0, MIDDLE] },
  { width: RACK.width, turn: Math.PI, position: [0, 0, BACK] },
];

/** Straight edges of the case and door, joined so that each fades as one object. */
function createCaseParts() {
  const bar = (size: [number, number, number], at: [number, number, number]) => {
    const shape = new BoxGeometry(...size);
    shape.translate(...at);
    return shape;
  };

  const top = bar([RACK.width + 0.05, 0.15, DEPTH + 0.02], [0, RACK.height / 2 - 0.075, MIDDLE]);
  const bottom = bar([RACK.width + 0.05, 0.1, DEPTH + 0.02], [0, -RACK.height / 2 + 0.05, MIDDLE]);
  const posts = SIDES.flatMap((side) =>
    [FRONT - 0.04, BACK + 0.04].map((z) => bar([0.06, RACK.height - 0.2, 0.06], [side * (HALF_WIDTH - 0.02), 0, z])),
  );
  const feet = SIDES.flatMap((side) =>
    [FRONT - 0.25, BACK + 0.25].map((z) =>
      bar([0.2, 0.07, 0.2], [side * (HALF_WIDTH - 0.22), -RACK.height / 2 - 0.03, z]),
    ),
  );

  // The back opens as two doors that meet in the middle, each with a handle.
  const seam = bar([0.05, DOOR.height, 0.04], [0, 0, BACK - 0.012]);
  const rearHandles = SIDES.map((side) => bar([0.03, 0.42, 0.05], [side * 0.075, -0.2, BACK - 0.04]));

  const { width, height } = DOOR;
  const edge = 0.03;
  const handleX = -width / 2 + 0.062;
  return {
    frame: mergeGeometries([top, ...posts, seam]),
    base: mergeGeometries([bottom, ...feet, ...rearHandles]),
    doorEdge: mergeGeometries([
      bar([width, edge, 0.05], [0, height / 2 - edge / 2, -0.02]),
      bar([width, edge, 0.05], [0, -height / 2 + edge / 2, -0.02]),
      bar([edge, height, 0.05], [width / 2 - edge / 2, 0, -0.02]),
      bar([edge, height, 0.05], [-width / 2 + edge / 2, 0, -0.02]),
    ]),
    handle: mergeGeometries([
      bar([0.05, 0.56, 0.05], [handleX, -0.35, 0.055]),
      bar([0.05, 0.05, 0.06], [handleX, -0.12, 0.02]),
      bar([0.05, 0.05, 0.06], [handleX, -0.58, 0.02]),
    ]),
  };
}

/** Runs `update` before every frame on each object that was given the returned ref. */
function useEachFrame<Item>(update: (item: Item) => void) {
  const items = useRef(new Set<Item>());
  useFrame(() => items.current.forEach((item) => update(item)));
  return useCallback((item: Item | null) => {
    if (!item) return;
    const set = items.current;
    set.add(item);
    return () => void set.delete(item);
  }, []);
}

/** The rack itself: a door that carries the portrait, perforated panels and a frame. */
export function Case({ pose }: PoseProps) {
  const portrait = useLoader(TextureLoader, "/images/portrait-map.webp");
  const { parts, glow } = useMemo(() => ({ parts: createCaseParts(), glow: createInteriorGlow() }), []);
  const { door, panels } = useMemo(() => {
    const map = portrait.clone();
    map.generateMipmaps = false;
    map.minFilter = LinearFilter;
    map.needsUpdate = true;
    return {
      door: new PerforatedMaterial({ ...DOOR, color: METAL.sheet, portrait: map }),
      panels: PANELS.map(
        ({ width }) =>
          new PerforatedMaterial({
            width,
            height: DOOR.height,
            margin: 0.16,
            pitch: 0.042,
            hole: 0.3,
            color: METAL.casing,
          }),
      ),
    };
  }, [portrait]);

  const root = useRef<Group>(null);
  const hinge = useRef<Group>(null);
  useFrame(() => {
    if (!root.current || !hinge.current) return;
    root.current.visible = pose.current.shell < 0.995;
    hinge.current.rotation.y = pose.current.door * 1.9;
  });
  const sheet = useEachFrame<PerforatedMaterial>((material) => {
    material.dissolved = pose.current.shell;
  });
  const solid = useEachFrame<MeshStandardMaterial>((material) => {
    material.opacity = 1 - MathUtils.smoothstep(pose.current.shell, 0.15, 0.75);
  });
  const lining = useEachFrame<MeshBasicMaterial>((material) => {
    material.opacity = pose.current.interior;
  });

  return (
    <group ref={root}>
      {/* Dark lining: hides the equipment until the door opens, and catches the cable light. */}
      <mesh position={[0, 0, 1.1]} renderOrder={1}>
        <planeGeometry args={[DOOR.width - 0.06, DOOR.height]} />
        <meshBasicMaterial ref={lining} map={glow} transparent toneMapped={false} />
      </mesh>

      {PANELS.map(({ width, turn, position }, index) => (
        <group key={turn} rotation-y={turn} position={position}>
          <mesh position={[0, 0, -0.05]} renderOrder={1}>
            <planeGeometry args={[width, DOOR.height]} />
            <meshBasicMaterial ref={lining} color={METAL.interior} transparent toneMapped={false} />
          </mesh>
          <mesh renderOrder={2}>
            <planeGeometry args={[width, DOOR.height]} />
            <primitive object={panels[index]} attach="material" ref={sheet} />
          </mesh>
        </group>
      ))}

      <mesh geometry={parts.frame} renderOrder={3}>
        <meshStandardMaterial ref={solid} color={METAL.casing} roughness={0.5} transparent />
      </mesh>
      <mesh geometry={parts.base} renderOrder={3}>
        <meshStandardMaterial ref={solid} color={METAL.graphite} roughness={0.5} transparent />
      </mesh>

      <group ref={hinge} position={[HALF_WIDTH, 0, DOOR.z]}>
        <group position={[-HALF_WIDTH, 0, 0]}>
          <mesh renderOrder={4}>
            <planeGeometry args={[DOOR.width, DOOR.height]} />
            <primitive object={door} attach="material" ref={sheet} />
          </mesh>
          <mesh geometry={parts.doorEdge} renderOrder={5}>
            <meshStandardMaterial ref={solid} color={METAL.brushed} roughness={0.5} transparent />
          </mesh>
          <mesh geometry={parts.handle} renderOrder={6}>
            <meshStandardMaterial ref={solid} color={METAL.graphite} roughness={0.5} transparent />
          </mesh>
        </group>
      </group>
    </group>
  );
}
