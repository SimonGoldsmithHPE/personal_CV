import type { LayerId } from "@/content/site";

/**
 * Colours come from the jackets of real fibre-optic cable, which are coded by type:
 * lime is OM5, violet OM4, aqua OM3, orange OM2 and yellow single-mode.
 * Dark text on each of them passes WCAG AA. Keep in step with globals.css.
 */
export const FIBRE: Record<LayerId, string> = {
  ai: "#a8d72f",
  advisory: "#db84b4",
  data: "#2bbfb7",
  storage: "#f68a32",
  systems: "#ffce1f",
};

export const METAL = {
  aluminium: "#e9eef1",
  brushed: "#dde3e7",
  sheet: "#f4f6f7",
  graphite: "#262d32",
  casing: "#37424a",
  ink: "#1b2125",
  interior: "#0f1316",
} as const;
