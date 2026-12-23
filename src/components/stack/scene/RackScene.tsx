"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Suspense, useCallback, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";
import { CanvasTexture, NeutralToneMapping, type Group, type MeshBasicMaterial } from "three";
import type { PoseProps } from "../pose";
import { Cables } from "./Cables";
import { Case } from "./Case";
import { RACK, UNITS } from "./dimensions";
import { Unit } from "./Unit";

export type PointerPosition = { x: number; y: number };

type SceneProps = PoseProps & {
  pointer: RefObject<PointerPosition>;
  /** Hands back a function that draws one more frame. The scene draws nothing until asked. */
  connect: (redraw: () => void) => void;
  onReady: () => void;
  /** Called if the browser takes the graphics chip away, which phones do to save memory. */
  onLost: () => void;
};

function Lamps() {
  return (
    <>
      <hemisphereLight args={["#f2f8fb", "#9da9b2", 2]} />
      <directionalLight
        position={[-4.5, 8, 7]}
        intensity={2.15}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-radius={5}
      >
        <orthographicCamera attach="shadow-camera" args={[-5, 5, 5, -5, 0.5, 26]} />
      </directionalLight>
      <directionalLight position={[6, 2, 5]} intensity={0.35} />
    </>
  );
}

/** Holds the whole rack, turns it as the page scrolls and leans it towards the mouse. */
function Rig({ pose, pointer, children }: Pick<SceneProps, "pose" | "pointer"> & { children: ReactNode }) {
  const turn = useRef<Group>(null);
  const stack = useRef<Group>(null);
  const eased = useRef<PointerPosition>({ x: 0, y: 0 });

  useFrame(({ invalidate }, delta) => {
    if (!turn.current || !stack.current) return;
    const { yaw, pitch, scale, shift, lift, centre } = pose.current;
    const target = pointer.current;
    const position = eased.current;
    const step = 1 - Math.exp(-7 * Math.min(delta, 0.05));
    position.x += (target.x - position.x) * step;
    position.y += (target.y - position.y) * step;

    turn.current.rotation.set(pitch + position.y * 0.05, yaw + position.x * 0.1, 0);
    turn.current.scale.setScalar(scale);
    turn.current.position.set(shift, lift, 0);
    stack.current.position.y = -centre;

    const remaining = Math.abs(target.x - position.x) + Math.abs(target.y - position.y);
    if (remaining > 0.003) invalidate();
  });

  return (
    <group ref={turn}>
      <group ref={stack}>{children}</group>
    </group>
  );
}

/** A soft shadow that seats the closed rack on the floor. */
function Floor({ pose }: PoseProps) {
  const material = useRef<MeshBasicMaterial>(null);
  const shadow = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 256;
    const context = canvas.getContext("2d")!;
    const gradient = context.createRadialGradient(128, 128, 0, 128, 128, 128);
    gradient.addColorStop(0, "rgba(27, 33, 37, 0.7)");
    gradient.addColorStop(0.5, "rgba(27, 33, 37, 0.34)");
    gradient.addColorStop(0.75, "rgba(27, 33, 37, 0.09)");
    gradient.addColorStop(1, "rgba(27, 33, 37, 0)");
    context.fillStyle = gradient;
    context.fillRect(0, 0, 256, 256);
    return new CanvasTexture(canvas);
  }, []);
  useFrame(() => {
    if (material.current) material.current.opacity = 1 - pose.current.shell;
  });
  return (
    <mesh position={[0, -RACK.height / 2 - 0.07, 0.1]} rotation-x={-Math.PI / 2}>
      <planeGeometry args={[4.9, 4.7]} />
      <meshBasicMaterial ref={material} map={shadow} transparent depthWrite={false} toneMapped={false} />
    </mesh>
  );
}

/**
 * Prepares every material before the first frame is drawn. The browser compiles them in the
 * background, so the page keeps scrolling smoothly while it works.
 */
function Prepare({ onPrepared }: { onPrepared: () => void }) {
  const { gl, scene, camera } = useThree();
  useEffect(() => {
    let wanted = true;
    void gl.compileAsync(scene, camera).then(() => {
      if (wanted) onPrepared();
    });
    return () => {
      wanted = false;
    };
  }, [gl, scene, camera, onPrepared]);
  return null;
}

/** Hands out the redraw function, and reports when the first frame is on screen. */
function Start({ connect, onReady }: Pick<SceneProps, "connect" | "onReady">) {
  const drawn = useRef(false);
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => {
    connect(() => invalidate());
    invalidate();
  }, [connect, invalidate]);

  useFrame(() => {
    if (drawn.current) return;
    drawn.current = true;
    requestAnimationFrame(() => requestAnimationFrame(onReady));
  });
  return null;
}

export default function RackScene({ pose, pointer, connect, onReady, onLost }: SceneProps) {
  const [prepared, setPrepared] = useState(false);
  const finishPreparing = useCallback(() => setPrepared(true), []);
  return (
    <Canvas
      // Draws nothing while preparing, and then only when asked.
      frameloop={prepared ? "demand" : "never"}
      shadows="percentage"
      dpr={[1, 2]}
      camera={{ position: [0, 0.6, 13], fov: 24, near: 1, far: 40 }}
      gl={{ alpha: true, antialias: true, toneMapping: NeutralToneMapping, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        // Checking each shader for mistakes makes the page wait, so only do it while developing.
        gl.debug.checkShaderErrors = process.env.NODE_ENV === "development";
        gl.domElement.addEventListener("webglcontextlost", onLost, { once: true });
      }}
    >
      <Lamps />
      <Suspense fallback={null}>
        <Rig pose={pose} pointer={pointer}>
          <Floor pose={pose} />
          {UNITS.map((placement) => (
            <Unit key={placement.id} pose={pose} placement={placement} />
          ))}
          <Cables pose={pose} />
          <Case pose={pose} />
        </Rig>
        {prepared ? <Start connect={connect} onReady={onReady} /> : <Prepare onPrepared={finishPreparing} />}
      </Suspense>
    </Canvas>
  );
}
