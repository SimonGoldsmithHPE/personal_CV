import gsap from "gsap";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { layers } from "@/content/site";
import { measureCaptions, openCaptions } from "./captions";
import { MOTION_ALLOWED, WIDE } from "./media";
import { resetPose, type Framing, type Pose } from "./pose";
import { followStory } from "./story";

gsap.registerPlugin(ScrollToPlugin, ScrollTrigger);

type TourOptions = {
  /** The element that holds the stage and the captions. */
  root: HTMLElement;
  pose: Pose;
  redraw: () => void;
  /** Called if the visitor asks for less motion while the page is open. */
  onMotionOff: () => void;
};

/**
 * Ties the rack and the captions to scrolling, and returns a function that undoes it.
 *
 * This is loaded after the page has appeared, because nothing here is needed until someone
 * scrolls. Until then, and without it, the page is complete and every link works.
 */
export function startTour(options: TourOptions): () => void {
  const media = gsap.matchMedia();
  media.add(`${WIDE} and ${MOTION_ALLOWED}`, () => followScroll("wide", options));
  media.add(`(not ${WIDE}) and ${MOTION_ALLOWED}`, () => followScroll("narrow", options));
  media.add(MOTION_ALLOWED, () => {
    const stop = openSlowly();
    return () => {
      stop();
      if (!window.matchMedia(MOTION_ALLOWED).matches) options.onMotionOff();
    };
  });
  return () => media.revert();
}

function followScroll(framing: Framing, { root, pose, redraw }: TourOptions): () => void {
  let clear = () => {};
  let measured = "";
  const size = () => `${root.offsetWidth} ${root.offsetHeight}`;
  const build = () => {
    clear();
    measured = size();
    const scene = { root, captions: measureCaptions(root), framing, pose, redraw };
    const stopStory = followStory(scene);
    const captions = openCaptions(scene);
    clear = () => {
      stopStory();
      captions.scrollTrigger?.kill();
      captions.kill();
    };
  };
  build();

  // Every position comes from where the text sits, so measure again if that changes.
  const rebuild = gsap.delayedCall(0.15, build).pause();
  const observer = new ResizeObserver(() => {
    if (size() !== measured) rebuild.restart(true);
  });
  observer.observe(root);

  return () => {
    observer.disconnect();
    rebuild.kill();
    clear();
    resetPose(pose, framing);
    gsap.set(root.querySelectorAll("[data-layer]"), { clearProps: "--open" });
    gsap.set(root.querySelectorAll("[data-turn]"), { clearProps: "opacity,visibility" });
  };
}

/** Links to the first layer open the rack, slowly enough to watch it come apart. */
function openSlowly(): () => void {
  const [first] = layers;
  let journey: gsap.core.Tween | undefined;

  const open = (event: MouseEvent) => {
    const link = event.target instanceof Element ? event.target.closest(`a[href="#${first.id}"]`) : null;
    const section = document.getElementById(first.id);
    const plainClick = event.button === 0 && !(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey);
    if (!link || !section || !plainClick) return;
    event.preventDefault();

    const margin = Number.parseFloat(getComputedStyle(section).scrollMarginTop) || 0;
    journey?.kill();
    journey = gsap.to(window, {
      // autoKill hands control back as soon as the visitor scrolls for themselves.
      scrollTo: { y: section.getBoundingClientRect().top + window.scrollY - margin, autoKill: true },
      duration: 3.6,
      ease: "sine.inOut",
      // Do what the link would have done: update the address, and move keyboard focus here.
      onComplete: () => void (window.location.hash = first.id),
    });
  };

  document.addEventListener("click", open);
  return () => {
    document.removeEventListener("click", open);
    journey?.kill();
  };
}
