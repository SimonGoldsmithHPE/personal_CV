import gsap from "gsap";
import type { LayerId } from "@/content/site";
import type { Framing, Pose } from "./pose";

/** One stage of the career, and where its text sits: pixels down from the top of the tour. */
export type Caption = { id: LayerId; element: HTMLElement; top: number; bottom: number };

export function measureCaptions(root: HTMLElement): Caption[] {
  const { top } = root.getBoundingClientRect();
  return gsap.utils.toArray<HTMLElement>("[data-layer]", root).map((element) => {
    const box = element.getBoundingClientRect();
    return { id: element.dataset.layer as LayerId, element, top: box.top - top, bottom: box.bottom - top };
  });
}

/** Where on screen a caption opens and the one before it has gone, as shares of the window height. */
const READING: Record<Framing, { enter: number; leave: number }> = {
  wide: { enter: 0.66, leave: 0.34 },
  narrow: { enter: 0.86, leave: 0.62 },
};

type Options = { root: HTMLElement; captions: Caption[]; framing: Framing; pose: Pose; redraw: () => void };

/**
 * Everything that keeps exact time with scrolling: each title widens as its cable plugs in, and
 * light runs along the cables. The rack moves at its own pace, in story.ts.
 */
export function openCaptions({ root, captions, framing, pose, redraw }: Options): gsap.core.Timeline {
  const range = Math.max(1, root.offsetHeight - window.innerHeight);
  const progressAt = (y: number, line: number) => gsap.utils.clamp(0, 1, (y - window.innerHeight * line) / range);
  const { enter, leave } = READING[framing];

  const timeline = gsap.timeline({
    defaults: { ease: "power2.inOut" },
    onUpdate: redraw,
    scrollTrigger: { trigger: root, start: "top top", end: "bottom bottom", scrub: 0.6 },
  });
  timeline.fromTo(pose, { pulse: 0 }, { pulse: 1, duration: 1, ease: "none" }, 0);
  // The turning control belongs to the closed rack, so it leaves as soon as the story starts.
  timeline.fromTo("[data-turn]", { autoAlpha: 1 }, { autoAlpha: 0, duration: 120 / range, ease: "none" }, 0);

  captions.forEach(({ element, top }, index) => {
    const start = progressAt(top, enter);
    const previousEnd = index === 0 ? start * 0.86 : progressAt(captions[index - 1].bottom, leave);
    const gap = Math.max(0.004, start - previousEnd);
    const at = previousEnd + gap * 0.2;
    // Nothing may run past 1, or every position before it would shift.
    const duration = Math.max(0.001, Math.min(gap * 1.5, 1 - at));
    timeline.fromTo(element, { "--open": 0 }, { "--open": 1, duration }, at);
  });

  // Go straight to the current scroll position. Without this, a page reloaded or resized
  // half-way down would replay everything above it.
  timeline.scrollTrigger?.getTween()?.progress(1);
  return timeline;
}
