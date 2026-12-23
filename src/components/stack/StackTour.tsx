"use client";

import dynamic from "next/dynamic";
import { catchError } from "next/error";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { MOTION_ALLOWED, WIDE } from "./media";
import { createPose, type Pose } from "./pose";
import type { PointerPosition } from "./scene/RackScene";

const RackScene = dynamic(() => import("./scene/RackScene"), { ssr: false });

/** How many times to rebuild the 3D scene if the browser keeps taking the graphics chip away. */
const MAX_ATTEMPTS = 3;

/**
 * waiting: the page has just arrived, showing the still picture
 * loading: the 3D scene is on its way, behind the still picture
 * ready:   the 3D scene has taken over
 * still:   there will be no 3D scene, so still pictures do the whole job
 */
type SceneState = "waiting" | "loading" | "ready" | "still";

function canShowScene(): boolean {
  const saveData = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
  if (saveData || !window.matchMedia(MOTION_ALLOWED).matches) return false;
  const context = document.createElement("canvas").getContext("webgl2");
  context?.getExtension("WEBGL_lose_context")?.loseContext();
  return context !== null;
}

function SceneFailed({ onFail }: { onFail: () => void }) {
  useEffect(onFail, [onFail]);
  return null;
}
const SceneBoundary = catchError(({ onFail }: { onFail: () => void }) => <SceneFailed onFail={onFail} />);

/**
 * Holds the rack in place while the captions scroll past it.
 *
 * The page arrives complete, with a still picture of the rack. The 3D version loads afterwards
 * and takes over, unless the visitor has asked for less motion or to save data.
 */
export function StackTour({ still, children }: { still: ReactNode; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const pose = useRef<Pose>(createPose("wide"));
  const pointer = useRef<PointerPosition>({ x: 0, y: 0 });
  const redraw = useRef<() => void>(() => {});
  const [scene, setScene] = useState<SceneState>("waiting");
  const [attempt, setAttempt] = useState(1);
  const [opened, setOpened] = useState(false);

  const connect = useCallback((next: () => void) => {
    redraw.current = next;
  }, []);
  const showScene = useCallback(() => setScene("ready"), []);
  const giveUp = useCallback(() => setScene("still"), []);
  const startAgain = useCallback(() => {
    setScene(attempt < MAX_ATTEMPTS ? "loading" : "still");
    setAttempt(attempt + 1);
  }, [attempt]);

  // Tie the sequence to scrolling.
  useEffect(() => {
    let stop: (() => void) | undefined;
    let wanted = true;
    void import("./tour").then(({ startTour }) => {
      if (!wanted || !root.current) return;
      stop = startTour({
        root: root.current,
        pose: pose.current,
        redraw: () => redraw.current(),
        onMotionOff: giveUp,
      });
    });
    return () => {
      wanted = false;
      stop?.();
    };
  }, [giveUp]);

  // Fetch the 3D scene once the page has settled, or as soon as the visitor does anything.
  useEffect(() => {
    const events = ["scroll", "pointerdown", "keydown", "touchstart"] as const;
    const begin = () => {
      stop();
      setScene(canShowScene() ? "loading" : "still");
    };
    const timer = window.setTimeout(begin, window.matchMedia(WIDE).matches ? 150 : 900);
    const stop = () => {
      window.clearTimeout(timer);
      events.forEach((name) => window.removeEventListener(name, begin));
    };
    events.forEach((name) => window.addEventListener(name, begin, { passive: true, once: true }));
    return stop;
  }, []);

  // The rack leans slightly towards the mouse. Touch screens are left alone.
  useEffect(() => {
    if (scene !== "ready" || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const follow = (event: PointerEvent) => {
      pointer.current = {
        x: (event.clientX / window.innerWidth) * 2 - 1,
        y: (event.clientY / window.innerHeight) * 2 - 1,
      };
      redraw.current();
    };
    window.addEventListener("pointermove", follow, { passive: true });
    return () => window.removeEventListener("pointermove", follow);
  }, [scene]);

  // Without the 3D scene, swap the closed rack for the separated one after the opening.
  useEffect(() => {
    if (scene !== "still") return;
    const observer = new IntersectionObserver(([entry]) => setOpened(!entry.isIntersecting), {
      rootMargin: "-50% 0px 0px 0px",
    });
    observer.observe(root.current!.querySelector(".caption-opening")!);
    return () => observer.disconnect();
  }, [scene]);

  return (
    <div ref={root} className="tour">
      <div className="stage" data-scene={scene} data-opened={opened}>
        <div className="stage-still">{still}</div>
        {scene === "loading" || scene === "ready" ? (
          <div className="stage-scene" aria-hidden="true">
            <SceneBoundary onFail={giveUp}>
              <RackScene
                key={attempt}
                pose={pose}
                pointer={pointer}
                connect={connect}
                onReady={showScene}
                onLost={startAgain}
              />
            </SceneBoundary>
          </div>
        ) : null}
      </div>
      <div className="captions">{children}</div>
    </div>
  );
}
