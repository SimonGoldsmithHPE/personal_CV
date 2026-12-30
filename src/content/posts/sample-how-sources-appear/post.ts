import type { Post } from "../types";

/**
 * A sample, for working on how posts look. It is a draft, so the live site never shows it. Its
 * figures and quotations are real, and each was read in the original on the day given.
 */
export const post: Post = {
  slug: "sample-how-sources-appear",
  title: ["Sample post:", "how sources appear"],
  summary:
    "A short piece that shows how a post is laid out and how its sources work. It is a draft, and it is never published.",
  topic: "infrastructure",
  published: "2026-12-29",
  inBrief: [
    "A number in the text stands for a source. Its card says what the source is, and when it was last checked.",
    "Every source is labelled by kind, and says what its publisher sells where that matters.",
    "The sources are also listed at the foot of the post, each with a link.",
  ],
  sources: [
    {
      id: "uptime-2026",
      title: "Uptime Institute Global Data Center Survey 2026",
      publisher: "Uptime Institute",
      published: "July 2026",
      url: "https://intelligence.uptimeinstitute.com/resource/uptime-institute-global-data-center-survey-2026",
      kind: "survey",
      checked: "2026-12-29",
      where: "Pages 9 and 10 of the report",
      note: "More than 800 data centre owners and operators answered, in April and May 2026.",
    },
    {
      id: "moduledge-2026",
      title: "Modular Data Center for AI: NVL72 Density, Speed, and the Retrofit Trap",
      publisher: "ModulEdge",
      author: "Yuri Milyutin",
      published: "July 2026, updated November 2026",
      url: "https://www.moduledge.com/blog/modular-data-center-ai",
      kind: "vendor",
      checked: "2026-12-29",
      where: "The questions and answers at the end",
      interest: "Prefabricated modular data centres",
    },
    {
      id: "jll-2026",
      title: "Getting data centers ready for the AI boom",
      publisher: "JLL",
      published: "October 2026",
      url: "https://www.jll.com/en-us/insights/getting-data-centers-ready-for-the-ai-boom",
      kind: "adviser",
      checked: "2026-12-29",
      interest: "Advice on property, including data centres",
      note: "The words quoted are those of Celina Chua, a director in JLL’s data centre team.",
    },
    {
      id: "miller-2026",
      title: "Liquid Cooling is Coming to the Power Shelf",
      publisher: "Data Center Richness",
      author: "Rich Miller",
      published: "October 2026",
      url: "https://datacenterrichness.substack.com/p/liquid-cooling-is-coming-to-the-power",
      kind: "press",
      checked: "2026-12-29",
    },
  ],
  draft: true,
};
