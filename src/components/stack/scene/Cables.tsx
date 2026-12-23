import { useFrame } from "@react-three/fiber";
import { useMemo, useRef, type RefObject } from "react";
import { MathUtils, type BufferGeometry, type Mesh, type MeshStandardMaterial, type Texture } from "three";
import type { LayerId } from "@/content/site";
import { FIBRE } from "../palette";
import type { PoseProps } from "../pose";
import { createCables, createPulseTexture } from "./cabling";

/** Seconds for light to run once down the cables when the scene appears. */
const SWITCH_ON = 3.2;

type CableProps = PoseProps & {
  colour: LayerId;
  geometry: BufferGeometry;
  pulse: Texture;
  /** Runs once from 0 to 1. */
  switchedOn: RefObject<number>;
};

function Cable({ pose, colour, geometry, pulse, switchedOn }: CableProps) {
  const mesh = useRef<Mesh>(null);
  const jacket = useRef<MeshStandardMaterial>(null);

  useFrame(() => {
    if (!mesh.current?.morphTargetInfluences || !jacket.current) return;
    const { spread, interior, pulse: travelled } = pose.current;
    mesh.current.morphTargetInfluences[0] = spread;
    jacket.current.emissiveIntensity = MathUtils.lerp(0.12, 1.5, interior);
    // Whole numbers look the same as 0, so the switch-on ends exactly where the page starts.
    const started = MathUtils.smootherstep(switchedOn.current, 0, 1);
    jacket.current.emissiveMap?.offset.setX(-(travelled * 3 + started));
  });

  return (
    // The cables move away from where they were built, so three.js can't tell when they're in view.
    <mesh ref={mesh} args={[geometry]} frustumCulled={false}>
      <meshStandardMaterial
        ref={jacket}
        color={FIBRE[colour]}
        emissive={FIBRE[colour]}
        emissiveMap={pulse}
        roughness={0.42}
      />
    </mesh>
  );
}

/** Fibre-optic cables. Light travels along them as the page scrolls. */
export function Cables({ pose }: PoseProps) {
  const { cables, pulse } = useMemo(() => ({ cables: createCables(), pulse: createPulseTexture() }), []);
  const switchedOn = useRef(0);
  useFrame(({ invalidate }, delta) => {
    if (switchedOn.current >= 1) return;
    switchedOn.current = Math.min(1, switchedOn.current + Math.min(delta, 0.05) / SWITCH_ON);
    invalidate();
  });
  return cables.map((cable, index) => (
    <Cable key={index} pose={pose} pulse={pulse} switchedOn={switchedOn} {...cable} />
  ));
}
