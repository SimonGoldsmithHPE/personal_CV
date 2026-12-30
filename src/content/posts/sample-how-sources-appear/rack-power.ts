import type { RackPowerProps } from "@/components/blog/figures/RackPower";

/**
 * The words and numbers of the figure in this post. The three marks are from Uptime Institute’s
 * 2026 survey, pages 9 and 10, read on 29 December 2026.
 */
export const rackPower: RackPowerProps = {
  ordinary: 5,
  least: 5,
  most: 130,
  step: 5,
  start: 100,
  slider: "Power of one rack",
  unit: "kW",
  result: "One {kw} kW rack draws what {racks} ordinary racks do.",
  resultSame: "A {kw} kW rack is an ordinary rack.",
  marksTitle: "Three points from the survey",
  marks: [
    { kw: 5, name: "The usual rack", detail: "4 to 5 kW is still the most common rack, as it has been for over a decade." },
    { kw: 30, name: "Where dense begins", detail: "Three in four sites have no rack at this level or above." },
    { kw: 100, name: "An AI rack", detail: "Some sites now run racks above this." },
  ],
};
