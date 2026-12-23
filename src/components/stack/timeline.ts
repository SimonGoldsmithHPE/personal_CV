import gsap from "gsap";
import { layers, type LayerId } from "@/content/site";
import { resetPose, type Framing, type Pose } from "./pose";
import { UNITS } from "./scene/dimensions";

/** How the rack is held while all five layers are visible, and while one is in focus. */
const OVERVIEW: Record<Framing, Partial<Pose>> = {
  wide: { yaw: -0.66, pitch: 0.42, scale: 0.6, centre: 0, shift: 0.1, lift: 0 },
  narrow: { yaw: -0.66, pitch: 0.42, scale: 0.58, centre: 0, shift: 0, lift: 0 },
};
const CLOSE_UP: Record<Framing, Pick<Pose, "scale" | "pitch" | "shift" | "lift">> = {
  wide: { scale: 1.04, pitch: 0.46, shift: 0.42, lift: 0.28 },
  narrow: { scale: 1.2, pitch: 0.46, shift: 0.1, lift: 0 },
};

/** Where on screen a caption is being read, as a share of the window height. */
const READING: Record<Framing, { enter: number; leave: number }> = {
  wide: { enter: 0.66, leave: 0.34 },
  narrow: { enter: 0.86, leave: 0.62 },
};

type Options = {
  root: HTMLElement;
  pose: Pose;
  framing: Framing;
  redraw: () => void;
};

/**
 * The whole sequence, tied to scrolling: the door opens, the case dissolves, the stack
 * separates, then each layer slides out while its caption is on screen.
 *
 * Positions are measured from the captions, so longer or shorter text keeps everything in step.
 */
export function buildTimeline({ root, pose, framing, redraw }: Options): gsap.core.Timeline {
  resetPose(pose, framing);

  const captions = gsap.utils.toArray<HTMLElement>("[data-layer]", root);
  const rootTop = root.getBoundingClientRect().top;
  const range = Math.max(1, root.offsetHeight - window.innerHeight);
  const progressAt = (documentY: number, line: number) =>
    gsap.utils.clamp(0, 1, (documentY - rootTop - window.innerHeight * line) / range);

  const { enter, leave } = READING[framing];
  const stops = captions.map((caption) => {
    const box = caption.getBoundingClientRect();
    const start = progressAt(box.top, enter);
    return { id: caption.dataset.layer as LayerId, caption, start, end: Math.max(start + 0.01, progressAt(box.bottom, leave)) };
  });

  const timeline = gsap.timeline({
    defaults: { ease: "power2.inOut" },
    onUpdate: redraw,
    scrollTrigger: { trigger: root, start: "top top", end: "bottom bottom", scrub: 0.6 },
  });

  const first = stops[0].start;
  timeline
    .to(pose, { pulse: 1, duration: 1, ease: "none" }, 0)
    .to(pose, { door: 1, duration: first * 0.52 }, first * 0.04)
    .to(pose, { interior: 0.55, duration: first * 0.2, ease: "none" }, first * 0.1)
    .to(pose, { interior: 0, duration: first * 0.2, ease: "none" }, first * 0.32)
    .to(pose, { ...OVERVIEW[framing], duration: first * 0.76 }, first * 0.1)
    .to(pose, { shell: 1, duration: first * 0.32, ease: "none" }, first * 0.3)
    .to(pose, { spread: 1, duration: first * 0.44 }, first * 0.46)
    .to(pose, { tint: 1, duration: first * 0.32, ease: "none" }, first * 0.5);

  stops.forEach(({ id, caption, start, end }, index) => {
    const previousEnd = index === 0 ? first * 0.86 : stops[index - 1].end;
    const gap = Math.max(0.004, start - previousEnd);
    const slideAt = previousEnd + gap * 0.2;
    // Nothing may run past 1, or every position before it would shift.
    const travel = { duration: Math.max(0.001, Math.min(gap * 1.5, 1 - slideAt)), ease: "power2.inOut" };
    const { openY } = UNITS.find((unit) => unit.id === id)!;

    timeline
      .to(pose, { ...CLOSE_UP[framing], centre: openY, yaw: index % 2 === 0 ? -0.58 : -0.7, ...travel }, previousEnd)
      .to(pose.focus[id], { out: 1, ...travel }, slideAt)
      .fromTo(caption, { "--open": 0 }, { "--open": 1, ...travel }, slideAt);
    if (index < layers.length - 1) {
      const nextGap = Math.max(0.004, stops[index + 1].start - end);
      timeline.to(pose.focus[id], { out: 0, duration: nextGap, ease: "power2.inOut" }, end);
    }
  });

  // Make the timeline exactly as long as the scroll range, so positions map one to one.
  if (timeline.duration() < 1) timeline.set({}, {}, 1);

  // Go straight to the current scroll position. Without this, a page reloaded or resized
  // half-way down would replay everything above it.
  timeline.scrollTrigger?.getTween()?.progress(1);
  return timeline;
}
