"use client";

import dynamic from "next/dynamic";
import { catchError } from "next/error";
import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { opening } from "@/content/site";
import { MOTION_ALLOWED, WIDE } from "./media";
import { createPose, type Pose } from "./pose";
import { Turntable } from "./turntable";

const RackScene = dynamic(() => import("./scene/RackScene"), { ssr: false });

/** How far one press of an arrow turns the rack: an eighth of the way round. */
const ARROW_TURN = Math.PI / 4;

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

/** Where the pointer is. A finger moving up or down is scrolling the page, so that is left out. */
const reach = ({ clientX, clientY, pointerType }: ReactPointerEvent): [number, number] =>
  [clientX, pointerType === "touch" ? 0 : clientY];

function Arrow({ flip = false }: { flip?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={flip ? "flip" : undefined}>
      <path d="M20 9c0 3.3-6 5.5-15.5 5M9 9.5 4 14l5 4.5" />
    </svg>
  );
}

/**
 * Holds the rack in place while the captions scroll past it.
 *
 * The page arrives complete, with a still picture of the rack. The 3D version loads afterwards
 * and takes over, unless the visitor has asked for less motion or to save data.
 */
export function StackTour({ still, children }: { still: ReactNode; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const pose = useRef<Pose>(createPose("wide"));
  const turntable = useRef(new Turntable());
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

  // The rack leans towards the mouse, and comes back to the front when the page is scrolled.
  useEffect(() => {
    if (scene !== "ready") return;
    const lean = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      turntable.current.leanTo((event.clientX / window.innerWidth) * 2 - 1, (event.clientY / window.innerHeight) * 2 - 1);
      redraw.current();
    };
    const comeHome = () => turntable.current.goHome();
    window.addEventListener("pointermove", lean, { passive: true });
    window.addEventListener("scroll", comeHome, { passive: true });
    return () => {
      window.removeEventListener("pointermove", lean);
      window.removeEventListener("scroll", comeHome);
    };
  }, [scene]);

  const grab = (event: ReactPointerEvent<HTMLElement>) => {
    const onButton = event.target instanceof Element && event.target.closest("button");
    if (scene !== "ready" || event.button !== 0 || onButton) return;
    // Keep following the pointer if it strays off the rack while the button is held down.
    event.currentTarget.setPointerCapture(event.pointerId);
    turntable.current.grab(...reach(event));
  };
  const drag = (event: ReactPointerEvent<HTMLElement>) => {
    turntable.current.drag(...reach(event));
    redraw.current();
  };
  const letGo = () => {
    turntable.current.release();
    redraw.current();
  };
  const turnBy = (angle: number) => {
    turntable.current.turnBy(angle);
    redraw.current();
  };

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
      <div
        className="stage"
        data-scene={scene}
        data-opened={opened}
        onPointerDown={grab}
        onPointerMove={drag}
        onPointerUp={letGo}
        onPointerCancel={letGo}
      >
        <div className="stage-still">{still}</div>
        {scene === "loading" || scene === "ready" ? (
          <div className="stage-scene" aria-hidden="true">
            <SceneBoundary onFail={giveUp}>
              <RackScene
                key={attempt}
                pose={pose}
                turntable={turntable}
                connect={connect}
                onReady={showScene}
                onLost={startAgain}
              />
            </SceneBoundary>
          </div>
        ) : null}
        <div className="turn" data-turn>
          <button type="button" aria-label={opening.turnLeft} onClick={() => turnBy(-ARROW_TURN)}>
            <Arrow />
          </button>
          <span aria-hidden="true">{opening.turnHint}</span>
          <button type="button" aria-label={opening.turnRight} onClick={() => turnBy(ARROW_TURN)}>
            <Arrow flip />
          </button>
        </div>
      </div>
      <div className="captions">{children}</div>
    </div>
  );
}
