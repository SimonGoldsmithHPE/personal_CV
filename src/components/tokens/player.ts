import { glide, secondsSince, settled, type Moving } from "@/lib/glide";
import { arrange, type Layer } from "./drawing";

/** How much lower the price of a token is, in per cent, and how many times as many are used. */
export type Numbers = { lower: number; times: number };

/** The fastest the figure may move, per second: the price by this share, and usage by this many layers. */
const PACE = { price: 0.8, times: 7 };

export type Player = { moveTo: (numbers: Numbers, atOnce: boolean) => void; stop: () => void };

/**
 * Moves the figure from one set of numbers to the next. The layers have weight, like the rack.
 *
 * It writes to the drawing directly, because asking React to redraw it 60 times a second would
 * be wasteful.
 */
export function createPlayer(svg: SVGSVGElement, first: Numbers): Player {
  const groups = [...svg.querySelectorAll<SVGGElement>("[data-layer-of]")];
  const [today] = groups.filter((group) => group.dataset.layerOf === "today");
  const later = groups.filter((group) => group.dataset.layerOf === "later");
  const level = svg.querySelector("[data-level]")!;

  const price: Moving = { value: 1 - first.lower / 100, speed: 0 };
  const times: Moving = { value: first.times, speed: 0 };
  let goal = first;
  let frame = 0;
  let last = 0;

  const paint = (group: SVGGElement, layer: Layer) => {
    group.setAttribute("opacity", String(layer.opacity));
    if (layer.opacity === 0) return;
    const [top, near, side] = group.querySelectorAll("path");
    top.setAttribute("d", layer.top);
    near.setAttribute("d", layer.near);
    side.setAttribute("d", layer.side);
    group.querySelector("text")!.setAttribute("transform", layer.label);
  };
  const draw = () => {
    const picture = arrange(price.value, times.value);
    paint(today, picture.today);
    later.forEach((group, index) => paint(group, picture.later[index]));
    level.setAttribute("d", picture.level);
  };

  const step = (now: number) => {
    const seconds = secondsSince(last, now);
    last = now;
    const newPrice = 1 - goal.lower / 100;
    glide(price, newPrice, 0.22, seconds, PACE.price);
    glide(times, goal.times, 0.26, seconds, PACE.times);
    const arrived = settled(price, newPrice) && settled(times, goal.times);
    if (arrived) {
      price.value = newPrice;
      times.value = goal.times;
    }
    draw();
    frame = arrived ? 0 : requestAnimationFrame(step);
  };

  return {
    moveTo(numbers, atOnce) {
      goal = numbers;
      if (atOnce) {
        Object.assign(price, { value: 1 - numbers.lower / 100, speed: 0 });
        Object.assign(times, { value: numbers.times, speed: 0 });
        draw();
      } else if (frame === 0) {
        last = performance.now();
        frame = requestAnimationFrame(step);
      }
    },
    stop() {
      cancelAnimationFrame(frame);
      frame = 0;
    },
  };
}
