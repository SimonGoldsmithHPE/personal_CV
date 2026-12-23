import gsap from "gsap";
import type { Caption } from "./captions";
import { glide, settled, type Moving } from "@/lib/glide";
import { resetPose, type Framing, type Pose } from "./pose";
import { UNITS } from "./scene/dimensions";

/** Seconds that each movement takes at its natural pace. */
const OPENING = 4;
const NEXT = 1.7;

/** The moment in the opening when all five layers are in view. Keep in step with render_stills.py. */
const DRAWN_BACK = 2.5;

/** How the rack is held once a layer is in focus. */
const CLOSE_UP: Record<Framing, Pick<Pose, "scale" | "shift" | "lift">> = {
  wide: { scale: 1.04, shift: 0.42, lift: 0.28 },
  narrow: { scale: 1.2, shift: 0.1, lift: 0 },
};

/**
 * When the rack moves on, as shares of the window height: from the moment the last line of one
 * caption passes `leave` until the title of the next reaches `arrive`.
 */
const CUES: Record<Framing, { leave: number; arrive: number }> = {
  wide: { leave: 0.62, arrive: 0.36 },
  narrow: { leave: 0.8, arrive: 0.64 },
};

/**
 * Every movement in order, timed in seconds: the door opens, the case dissolves, the stack
 * separates, then the layers slide out one after another.
 */
function direct(pose: Pose, framing: Framing): gsap.core.Timeline {
  const [first, ...others] = UNITS;
  const film = gsap.timeline({ paused: true, defaults: { ease: "sine.inOut" } });

  film
    .to(pose, { door: 1, duration: 1.9 }, 0)
    .to(pose, { interior: 0.55, duration: 0.8 }, 0.2)
    .to(pose, { interior: 0, duration: 0.8 }, 1)
    .to(pose, { shell: 1, duration: 1.4 }, 0.9)
    .to(pose, { spread: 1, duration: 1.6 }, 1)
    .to(pose, { tint: 1, duration: 1.2 }, 1.2)
    // One long, slow turn throughout. Meanwhile the view draws back, then closes in.
    .to(pose, { yaw: -0.56, pitch: 0.46, duration: OPENING }, 0)
    .to(pose, { scale: 0.6, lift: 0, duration: DRAWN_BACK }, 0)
    .to(pose, { ...CLOSE_UP[framing], centre: first.openY, duration: OPENING - DRAWN_BACK }, DRAWN_BACK)
    // The first layer keeps its colour as it slides out, and the others return to bare metal.
    .to(pose.focus[first.id], { out: 1, duration: 1.2 }, OPENING - 1.2)
    .to(pose, { tint: 0, duration: 1.2 }, OPENING - 1.2);

  others.forEach((unit, index) => {
    const start = OPENING + NEXT * index;
    film
      .to(pose, { centre: unit.openY, yaw: index % 2 === 0 ? -0.76 : -0.5, duration: NEXT }, start)
      .to(pose.focus[UNITS[index].id], { out: 0, duration: NEXT * 0.6 }, start)
      .to(pose.focus[unit.id], { out: 1, duration: NEXT * 0.6 }, start + NEXT * 0.4);
  });

  // Play it through once, unseen, so that every movement knows where it starts.
  return film.progress(1).progress(0);
}

/** One movement: the seconds of film it covers, and the pixels of scrolling that call for it. */
type Act = { start: number; seconds: number; from: number; to: number };

type Options = { root: HTMLElement; captions: Caption[]; framing: Framing; pose: Pose; redraw: () => void };

/**
 * Moves the rack through its story as the page scrolls. Returns a function that stops it.
 *
 * Scrolling decides which moment to show, but the rack has weight and travels there at its own
 * pace. A click of the mouse wheel or a flick of the finger can't jerk it.
 */
export function followStory({ root, captions, framing, pose, redraw }: Options): () => void {
  resetPose(pose, framing);
  const film = direct(pose, framing);

  const { leave, arrive } = CUES[framing];
  const top = root.getBoundingClientRect().top + window.scrollY;
  const end = root.offsetHeight - window.innerHeight;
  const acts = captions.map((caption, index): Act => {
    const from = index === 0 ? 0 : captions[index - 1].bottom - window.innerHeight * leave;
    return {
      start: index === 0 ? 0 : OPENING + NEXT * (index - 1),
      seconds: index === 0 ? OPENING : NEXT,
      from,
      to: Math.max(from + 1, Math.min(end, caption.top - window.innerHeight * arrive)),
    };
  });

  /** The moment of film that belongs to the current scroll position. */
  const wanted = () => {
    const y = window.scrollY - top;
    return acts.reduce((time, act) => time + act.seconds * gsap.utils.clamp(0, 1, (y - act.from) / (act.to - act.from)), 0);
  };
  /** Counts movements, so 1.5 is half-way through the second. */
  const movement = (time: number) =>
    acts.reduce((count, act) => count + gsap.utils.clamp(0, 1, (time - act.start) / act.seconds), 0);

  const shown: Moving = { value: wanted(), speed: 0 };
  const show = () => {
    film.time(shown.value);
    redraw();
  };

  let playing = false;
  const pause = () => {
    playing = false;
    gsap.ticker.remove(play);
  };
  function play(_time: number, milliseconds: number) {
    const goal = wanted();
    // Natural pace for the next movement. Hurry only if the reader is several movements ahead.
    const pace = Math.max(1, Math.abs(movement(goal) - movement(shown.value)) ** 1.5);
    glide(shown, goal, 0.4, Math.min(milliseconds, 50) / 1000, pace);
    if (settled(shown, goal)) pause();
    show();
  }
  const resume = () => {
    if (playing) return;
    playing = true;
    gsap.ticker.add(play);
  };

  show();
  window.addEventListener("scroll", resume, { passive: true });
  return () => {
    window.removeEventListener("scroll", resume);
    pause();
    film.kill();
  };
}
