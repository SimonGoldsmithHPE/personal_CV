import { glide, secondsSince, settled, type Moving } from "@/lib/glide";
import { MOTION_ALLOWED } from "../stack/media";
import { planCrossing, planRoutes, type Point, type Route } from "./route";

/** Wide enough for cables to run down the margin. Keep in step with sections.css. */
const HAS_MARGIN = "(min-width: 64rem)";

/** The end of the first cable stays level with this line, as a share of the window height. */
const LINE = 0.78;
/** Each cable is a little longer than the one before, so that their plugs fit side by side. */
const LONGER = 17;
/** The fastest a cable is laid, in pixels per second. */
const PACE = 1500;
/** A cable never trails further behind than this many window heights, however far the page jumps. */
const FURTHEST_BEHIND = 1.2;
/** A title opens while the last stretch of its cable is laid, in pixels. */
const LAST_STRETCH = 90;
/** Plugs are drawn this much smaller until they reach their socket. */
const SMALL = 0.74;

type Cable = {
  heading: HTMLElement;
  plug: HTMLElement;
  group: SVGGElement;
  /** Where it plugs in, in pixels from the top left of the page below the rack. */
  port: Point;
  route: Route;
  /** Pixels laid along the route. */
  laid: Moving;
  /** 0 is unplugged and 1 is plugged in, which also opens the title. */
  plugged: Moving;
};

/**
 * Lays the cables that leave the rack. On wide screens they run down the margin of the page, and
 * one turns off into each section. On narrow ones they sweep across the page, and every section
 * has a short cable that comes in from the edge.
 *
 * Like the rack, scrolling only decides where they should be, and they get there at their own
 * pace. For visitors who prefer no motion, they are all in place from the start.
 *
 * Returns a function that takes them all away again.
 */
export function layCables(root: HTMLElement): () => void {
  const groups = root.querySelectorAll<SVGGElement>("[data-cable]");
  const cables = [...root.querySelectorAll<HTMLElement>("[data-port]")].map(
    (heading, index): Cable => ({
      heading,
      plug: heading.querySelector<HTMLElement>(".plug")!,
      group: groups[index],
      port: { x: 0, y: 0 },
      route: planCrossing({ from: { x: 1, y: 0 }, to: { x: 0, y: 1 }, count: 1, pitch: 0 })[0],
      laid: { value: 0, speed: 0 },
      plugged: { value: 0, speed: 0 },
    }),
  );
  const calm = !window.matchMedia(MOTION_ALLOWED).matches;
  /** Distance from the top of the page to the end of the rack's story. */
  let top = 0;
  let roomy = false;

  const plan = (box: DOMRect): Route[] => {
    const rem = Number.parseFloat(getComputedStyle(document.documentElement).fontSize);
    const ports = cables.map(({ port }) => port);
    if (!roomy) {
      const pitch = 0.55 * rem;
      root.style.setProperty("--cable", `${(pitch * 0.74).toFixed(2)}px`);
      return planCrossing({
        // All of it sits between the rack and the first title, because the rack covers what is behind it.
        from: { x: box.width + 2 * rem, y: 3 * rem },
        to: { x: -2 * rem, y: ports[0].y - 5 * rem },
        count: cables.length,
        pitch,
      });
    }
    const height = window.innerHeight;
    const stage = document.querySelector(".stage")!.getBoundingClientRect();
    const turn = 0.75 * rem;
    const lane = ports[0].x - 1.05 * rem - turn;
    const pitch = Math.min(0.62 * rem, (lane - 0.4 * rem) / (cables.length - 1));
    root.style.setProperty("--cable", `${(pitch * 0.74).toFixed(2)}px`);
    return planRoutes({
      hidden: -0.85 * height,
      from: { x: stage.left + stage.width / 2 - box.left, y: -0.42 * height },
      settled: ports[0].y - 0.1 * height,
      ports,
      lane,
      pitch,
      turn,
    });
  };

  const measure = () => {
    const box = root.getBoundingClientRect();
    top = box.top + window.scrollY;
    roomy = window.matchMedia(HAS_MARGIN).matches;
    root.dataset.cables = roomy ? "margin" : "crossing";
    for (const cable of cables) {
      const { heading, plug } = cable;
      const place = heading.getBoundingClientRect();
      cable.port = {
        x: place.left - box.left + plug.offsetLeft + plug.offsetWidth,
        y: place.top - box.top + plug.offsetTop + plug.offsetHeight / 2,
      };
    }
    plan(box).forEach((route, index) => {
      cables[index].route = route;
      cables[index].group.querySelector("path")!.setAttribute("d", route.path);
    });
  };

  /** Where scrolling wants a cable to be. */
  const goalOf = ({ port, route }: Cable, index: number) => {
    const line = window.scrollY - top + window.innerHeight * LINE;
    // Nothing comes out from under the rack until its own story is over.
    const storyOver = window.scrollY >= top - window.innerHeight - 1;
    const reached = line >= port.y;
    // For visitors who prefer no motion, every cable is already plugged in.
    if (calm) return { laid: storyOver || !roomy ? route.length : 0, plugged: 1 };
    if (!roomy) return { laid: storyOver ? route.lengthTo(line + 60) : 0, plugged: reached ? 1 : 0 };
    if (!storyOver) return { laid: 0, plugged: 0 };
    return { laid: reached ? route.length : route.lengthTo(Math.min(port.y - 1, line + index * LONGER)), plugged: 0 };
  };

  const draw = ({ heading, group, route, laid, plugged }: Cable) => {
    if (roomy) plugged.value = Math.min(1, Math.max(0, 1 - (route.length - laid.value) / LAST_STRETCH));
    heading.style.setProperty("--open", plugged.value.toFixed(3));
    group.toggleAttribute("hidden", laid.value < 1);
    group.querySelector("path")!.setAttribute("stroke-dasharray", `${laid.value.toFixed(1)} ${(route.length + 10).toFixed(1)}`);
    const { x, y, angle } = route.end(Math.max(0.01, laid.value));
    const size = SMALL + (1 - SMALL) * plugged.value;
    group
      .querySelector("rect")!
      .setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${angle.toFixed(1)}) scale(${size.toFixed(3)})`);
  };

  const arrive = () => {
    cables.forEach((cable, index) => {
      const goal = goalOf(cable, index);
      Object.assign(cable.laid, { value: goal.laid, speed: 0 });
      Object.assign(cable.plugged, { value: goal.plugged, speed: 0 });
      draw(cable);
    });
  };

  let frame = 0;
  let last = 0;
  const step = (now: number) => {
    const seconds = secondsSince(last, now);
    last = now;
    let moving = false;
    cables.forEach((cable, index) => {
      const { laid, plugged } = cable;
      const goal = goalOf(cable, index);
      const still = laid.value === goal.laid && laid.speed === 0 && (roomy || (plugged.value === goal.plugged && plugged.speed === 0));
      if (still) return;

      const furthest = FURTHEST_BEHIND * window.innerHeight;
      laid.value = Math.min(goal.laid + furthest, Math.max(goal.laid - furthest, laid.value));
      glide(laid, goal.laid, 0.3, seconds, PACE);
      if (Math.abs(laid.value - goal.laid) < 0.2 && Math.abs(laid.speed) < 4) Object.assign(laid, { value: goal.laid, speed: 0 });
      else moving = true;

      if (!roomy) {
        glide(plugged, goal.plugged, 0.24, seconds, 4);
        if (settled(plugged, goal.plugged)) Object.assign(plugged, { value: goal.plugged, speed: 0 });
        else moving = true;
      }
      draw(cable);
    });
    frame = moving ? requestAnimationFrame(step) : 0;
  };
  const follow = () => {
    if (calm) arrive();
    else if (frame === 0) {
      last = performance.now();
      frame = requestAnimationFrame(step);
    }
  };

  // Everything is placed by where the headings are, so measure again whenever the page changes shape.
  let measured = "";
  const observer = new ResizeObserver(() => {
    const size = `${root.offsetTop} ${root.offsetWidth} ${root.offsetHeight}`;
    if (size === measured) return;
    measured = size;
    measure();
    arrive();
  });
  observer.observe(root);
  observer.observe(document.body); // A change to the rack above moves this part without resizing it.
  window.addEventListener("scroll", follow, { passive: true });

  return () => {
    observer.disconnect();
    window.removeEventListener("scroll", follow);
    cancelAnimationFrame(frame);
    delete root.dataset.cables;
    for (const { heading } of cables) heading.style.removeProperty("--open");
  };
}
