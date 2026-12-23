import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { Color, MathUtils, type Group, type MeshStandardMaterial } from "three";
import { layers } from "@/content/site";
import { FIBRE, METAL } from "../palette";
import type { PoseProps } from "../pose";
import type { UnitPlacement } from "./dimensions";
import { createEquipment } from "./equipment";
import { createPrintedYear } from "./printed";

/** One piece of equipment: a stage of the career, with its first year printed on the lid. */
export function Unit({ pose, placement }: PoseProps & { placement: UnitPlacement }) {
  const { id, height, closedY, openY } = placement;
  const invalidate = useThree((state) => state.invalidate);
  const group = useRef<Group>(null);
  const body = useRef<MeshStandardMaterial>(null);

  const { equipment, year, bare, painted } = useMemo(() => {
    const equipment = createEquipment(id, height);
    const { startYear } = layers.find((layer) => layer.id === id)!;
    return {
      equipment,
      year: createPrintedYear(startYear, equipment.label.width / equipment.label.depth, invalidate),
      bare: new Color(METAL.aluminium),
      // The lamp is a little brighter than white, so darken the paint to match the page's colour.
      painted: new Color(FIBRE[id]).multiplyScalar(0.83),
    };
  }, [id, height, invalidate]);

  useFrame(() => {
    if (!group.current || !body.current) return;
    const { spread, focus, tint, interior } = pose.current;
    const { out } = focus[id];
    const furthestOut = Math.max(...Object.values(focus).map((layer) => layer.out));

    group.current.visible = interior < 0.995;
    group.current.position.set(0, MathUtils.lerp(closedY, openY, spread), out * 0.55);
    // Every unit is painted until one slides out. Then the others return to bare metal.
    body.current.color.lerpColors(bare, painted, MathUtils.clamp(tint * (1 - furthestOut) + out, 0, 1));
  });

  const { label } = equipment;
  return (
    <group ref={group}>
      <mesh geometry={equipment.body} castShadow receiveShadow>
        <meshStandardMaterial ref={body} roughness={0.5} />
      </mesh>
      <mesh geometry={equipment.metal} castShadow receiveShadow>
        <meshStandardMaterial color={METAL.brushed} roughness={0.5} />
      </mesh>
      <mesh geometry={equipment.dark} receiveShadow>
        <meshStandardMaterial color={METAL.graphite} roughness={0.7} />
      </mesh>
      <mesh geometry={equipment.accent} castShadow>
        <meshStandardMaterial color={FIBRE[id]} roughness={0.5} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, height / 2 + 0.003, label.z]} receiveShadow>
        <planeGeometry args={[label.width, label.depth]} />
        <meshStandardMaterial map={year} transparent roughness={0.6} polygonOffset polygonOffsetFactor={-2} />
      </mesh>
    </group>
  );
}
