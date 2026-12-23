/**
 * Every word on the website lives in this file.
 *
 * To update the site, edit the text here and push. Nothing else needs to change.
 * This repository is public, so only add text that is fit to be published.
 */

/** The five stages of the career, which are also the five layers of the 3D rack. */
export type LayerId = "ai" | "advisory" | "data" | "storage" | "systems";

export type Role = {
  title: string;
  employer: string;
  period: string;
};

export type Layer = {
  id: LayerId;
  /** Heading shown beside the layer. Each entry is one line. */
  title: string[];
  /** Years as read in text. */
  period: string;
  /** Large numeral printed on the equipment itself. */
  startYear: string;
  /** One or two sentences that sum up this stage. */
  summary: string;
  roles: Role[];
  highlights: string[];
};

export const person = {
  name: "Simon Goldsmith",
  jobTitle: "Principal Solutions Architect, HPE Private Cloud AI",
  location: "Bristol, UK",
  linkedIn: "https://www.linkedin.com/in/simon-goldsmith-65709b1a7",
} as const;

export const meta = {
  url: "https://simon-goldsmith.co.uk",
  title: "Simon Goldsmith, Principal Solutions Architect for Private Cloud AI",
  description:
    "Simon Goldsmith advises organisations on enterprise AI: the strategy, the business case and the infrastructure it needs. Over 25 years in enterprise IT.",
} as const;

export const opening = {
  /** Each entry is one line of the headline. */
  headline: ["I worked my way", "up the stack to", "enterprise AI."],
  introduction:
    "I’m Simon Goldsmith, a Principal Solutions Architect in HPE’s Private Cloud AI team. After more than 25 years in enterprise IT, I advise leaders on AI strategy, the business case and the infrastructure it needs.",
  primaryAction: "Get in touch",
  secondaryAction: "Open the stack",
  /** The control under the rack. */
  turnHint: "Drag to turn",
  turnLeft: "Turn the rack left",
  turnRight: "Turn the rack right",
  imageDescription:
    "An equipment rack with a perforated steel door. The holes in the door vary in size to form a portrait of Simon Goldsmith, with coloured fibre-optic cables glowing behind it.",
  openedImageDescription:
    "The rack taken apart. Five pieces of equipment float one above the other, each in its own colour and printed with a year: 2025, 2021, 2018, 2005 and 2000.",
} as const;

/** Newest first, so scrolling down goes back in time and down the rack. */
export const layers: Layer[] = [
  {
    id: "ai",
    title: ["Private cloud AI"],
    period: "2025 to now",
    startYear: "2025",
    summary:
      "I help customers across the UK, Ireland, the Middle East and Africa work out where AI will pay its way, what it costs to run and what it needs from their data centre. The platform is HPE Private Cloud AI, which HPE co-engineered with NVIDIA.",
    roles: [
      {
        title: "Principal Solutions Architect, Private Cloud AI (UKIMEA)",
        employer: "Hewlett Packard Enterprise",
        period: "Jan 2025 to now",
      },
    ],
    highlights: [
      "Led or directly engaged in 7+ customer wins in FY26, across telecoms, transportation and logistics, the UK public sector, AI NeoCloud and AI software for regulated industries.",
      "One of three HPE AI Ambassadors for the region, in a global group of around 50 that advises product teams on what customers need.",
      "Hybrid Cloud Sales Champions award for customer material on the platform’s power, cooling and other physical requirements.",
    ],
  },
  {
    id: "advisory",
    title: ["Architecture", "and advisory"],
    period: "2021 to 2025",
    startYear: "2021",
    summary:
      "I was one of a small number of Strategic Digital Advisors at HPE in the UK and Ireland. I was also global lead solutions architect for several of HPE’s largest European investment banks, presenting up to C-suite level.",
    roles: [
      {
        title: "Enterprise Architect and Lead Solutions Advisor",
        employer: "Hewlett Packard Enterprise",
        period: "Feb 2021 to Jan 2025",
      },
    ],
    highlights: [
      "Co-led HPE’s Digital Next Advisory programme in the UK and Ireland for three years. It starts with the customer’s business strategy and uses that to set technology priorities.",
      "Led workshops for a UK consumer bank on its data and AI strategy, an energy supplier on data from its offshore wind farms, and a legal firm on its unstructured documents.",
      "Core member of the architecture team for a 110,000-seat virtual desktop solution for a global investment bank.",
    ],
  },
  {
    id: "data",
    title: ["Data platforms"],
    period: "2018 to 2021",
    startYear: "2018",
    summary:
      "I was a global presales specialist for HPE’s storage and data platforms, including work with large financial services customers.",
    roles: [
      {
        title: "Global Storage Presales Specialist",
        employer: "Hewlett Packard Enterprise",
        period: "Aug 2018 to Feb 2021",
      },
    ],
    highlights: [
      "Co-lead creator of HPE’s Database Platform as a Service, covering architecture, automation, service definition and go-to-market. It was built for a global investment bank and then extended to other accounts.",
      "My abstract on it was selected for HPE TechCon 2021.",
      "Responsible for the technical modelling and executive presentation of a proposal to refresh a European investment bank’s global storage estate.",
    ],
  },
  {
    id: "storage",
    title: ["Storage"],
    period: "2005 to 2018",
    startYear: "2005",
    summary:
      "I went from storage engineer to architect, designing the systems that large organisations keep their data on.",
    roles: [
      {
        title: "Senior Storage Consultant",
        employer: "HP, then Hewlett Packard Enterprise",
        period: "Feb 2014 to Aug 2018",
      },
      { title: "Solutions Architect", employer: "CSC", period: "Feb 2013 to Jan 2014" },
      {
        title: "Storage Consultant, then Technical Architect",
        employer: "HP",
        period: "Apr 2011 to Feb 2013",
      },
      {
        title: "Storage Engineer, Storage Consultant, then Technical Architect",
        employer: "CSC",
        period: "Nov 2005 to Mar 2011",
      },
    ],
    highlights: [
      "Lead storage architect on a bid to refresh a global investment bank’s storage estate of over 80PB, covering architecture, sizing, total cost of ownership and data migration.",
    ],
  },
  {
    id: "systems",
    title: ["Systems"],
    period: "2000 to 2005",
    startYear: "2000",
    summary:
      "I started as a system administrator and became a storage engineer. Before that I studied visualisation, which still shapes how I explain technology.",
    roles: [
      {
        title: "System Administrator, then Storage Engineer",
        employer: "Various companies",
        period: "Jan 2000 to Nov 2005",
      },
      {
        title: "HND Visualisation (Merit)",
        employer: "University of Teesside",
        period: "1999",
      },
    ],
    highlights: [],
  },
];

export const economics = {
  title: "Cheaper tokens, bigger bills",
  paragraphs: [
    "AI usage is measured in tokens. The price of a token keeps falling, but organisations use far more of them, so the total bill can still rise. Tokenomics is the economics of running AI at that scale.",
    "I’m the lead author of HPE’s presentation materials on the subject. They became the basis for assets across HPE, and I’ve presented HPE’s point of view at AI Summit London and at HPE and NVIDIA AI Roadshow events.",
  ],
  quote: {
    text: "…whose insights on Tokenomics helped inspire many of the ideas explored in this article.",
    source: "Aaron Lamond, HPE Developer Portal, July 2026",
    linkLabel: "Read the article",
    href: "https://developer.hpe.com/blog/tokenomics-understanding-the-economics-of-enterprise-ai/",
  },
} as const;

export type Talk = { year: string; event: string; detail: string };

export const talks: { title: string; items: Talk[]; also: string[] } = {
  title: "On stage",
  items: [
    { year: "2026", event: "AI Summit London", detail: "HPE’s point of view on AI tokenomics" },
    { year: "2026", event: "HPE and NVIDIA AI Roadshow", detail: "AI tokenomics, at several events" },
    {
      year: "2026",
      event: "HPE TechJam",
      detail: "Breakout session at HPE’s European technical conference for employees and partners",
    },
    {
      year: "2025",
      event: "HPE Discover Barcelona",
      detail: "Breakout session at HPE’s European customer conference",
    },
    { year: "2019", event: "VMworld Europe", detail: "Breakout session to around 100 delegates" },
  ],
  also: [
    "Led more than 20 digital transformation sessions with customers at HPE Discover Barcelona in 2024 and 2025.",
    "On the speaker roster for AI at HPE’s Customer Innovation Centre.",
    "Contributor to HPE TechCon, HPE’s flagship internal technical innovation conference, in 2021 and 2024, and abstract reviewer in 2025 and 2026.",
    "Represented HPE at Sibos 2019, the global financial services conference.",
    "Technology mentor on HPE’s Early Careers programme.",
  ],
};

export const built = {
  title: "Tools I’ve built",
  introduction:
    "I built two apps in 2026 to help HPE teams explain Private Cloud AI (PCAI) to customers and partners, and to save them time. PCAI teams around the world recognise both.",
  items: ["PCAI Solution on a Page", "PCAI Platform Lens"],
} as const;

export const skills = {
  title: "Skills",
  groups: [
    {
      name: "AI",
      items: "Private cloud AI (HPE and NVIDIA), RAG, AI economics (tokenomics), data centre readiness",
    },
    {
      name: "Infrastructure",
      items: "Storage, compute, hybrid cloud, virtualisation, containers, data protection and recovery",
    },
    {
      name: "Advisory",
      items: "Digital transformation strategy, C-suite engagement, workshops, business cases, TCO and ROI",
    },
    {
      name: "Sectors",
      items: "Financial services, public sector, security and defence, telecoms, energy",
    },
  ],
} as const;

/** Keep describing these as training courses, as the CV does. */
export const training = {
  title: "Training courses",
  items: [
    { name: "HPE TechPro Badges", detail: "Hybrid cloud, AI, NVIDIA AI and HPE Private Cloud AI", year: "2025, 2026" },
    { name: "CISSP and CCSP", detail: "Information systems and cloud security", year: "2022" },
    { name: "HPE Digital Next Advisory 2.0", detail: "Strategic Digital Advisor", year: "2022" },
    { name: "TOGAF 9.2 Practitioner", detail: "Enterprise architecture", year: "2021" },
  ],
} as const;

export const contact = {
  title: "Get in touch",
  introduction:
    "If you’d like to talk about enterprise AI, AI economics or a speaking opportunity, send me a message.",
  linkedInLabel: "Message me on LinkedIn",
} as const;

export const footer = {
  disclaimer: "This is my personal website. The views here are my own, not HPE’s.",
} as const;
