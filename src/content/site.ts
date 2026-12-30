/**
 * Every word on the website lives in this file.
 *
 * To update the site, edit the text here and push. Nothing else needs to change.
 * This repository is public, so only add text that is fit to be published.
 */

import { typeset } from "@/lib/typeset";
import type { SourceKind, Topic, TopicId } from "./posts/types";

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
  /** Short enough to fit under an icon on a phone. */
  shortName: "S. Goldsmith",
  jobTitle: "Principal Solutions Architect, HPE Private Cloud AI",
  linkedIn: "https://www.linkedin.com/in/simon-goldsmith-65709b1a7",
} as const;

export const meta = {
  url: "https://www.simon-goldsmith.co.uk",
  title: "Simon Goldsmith, Principal Solutions Architect for Private Cloud AI",
  description:
    "Simon Goldsmith advises organisations on enterprise AI: the strategy, the business case and the infrastructure it needs. Over 25 years in enterprise IT.",
  /** For people who can’t see the picture that LinkedIn and others show with a link to the site. */
  shareImageDescription:
    "Simon Goldsmith, Principal Solutions Architect, HPE Private Cloud AI. “I worked my way up the stack to enterprise AI”. The words are beside an equipment rack. The holes in its steel door form Simon’s portrait, with coloured fibre-optic cables behind it.",
} as const;

export const navigation = {
  skip: "Skip to main content",
  career: "Career",
  skills: "Skills",
  /** Only in the menu once a post has been published. */
  blog: "Blog",
  contact: "Contact",
  backToTop: "Back to the top",
} as const;

export const opening = typeset({
  /** Each entry is one line of the headline. */
  headline: ["I worked my way", "up the stack to", "enterprise AI"],
  introduction:
    "I’m Simon Goldsmith, a Principal Solutions Architect in HPE’s Private Cloud AI team. After more than 25 years in enterprise IT, I advise leaders on AI strategy, the business case and the infrastructure it needs.",
  primaryAction: "Get in touch",
  secondaryAction: "Open the stack",
  /** The two arrows under the rack, read out by screen readers. */
  turnLeft: "Turn the rack left",
  turnRight: "Turn the rack right",
  imageDescription:
    "An equipment rack with a perforated steel door. The holes in the door vary in size to form a portrait of Simon Goldsmith, with coloured fibre-optic cables glowing behind it.",
  openedImageDescription:
    "The rack taken apart. Five pieces of equipment float one above the other, each in its own colour and printed with a year: 2025, 2021, 2018, 2005 and 2000.",
} as const);

/** Newest first, so scrolling down goes back in time and down the rack. */
export const layers: Layer[] = typeset([
  {
    id: "ai",
    title: ["Private Cloud AI"],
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
      "Led or directly engaged in 7+ customer wins in FY25 and FY26, across telecoms, transportation and logistics, the UK public sector, AI NeoCloud and AI software for regulated industries.",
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
      "I was one of a small number of Strategic Digital Advisors at HPE in the UK and Ireland. I was also global lead solutions architect for several of HPE’s largest European investment banking customers, presenting up to C‑suite level.",
    roles: [
      {
        title: "Enterprise Architect and Lead Solutions Advisor",
        employer: "Hewlett Packard Enterprise",
        period: "Feb 2021 to Jan 2025",
      },
    ],
    highlights: [
      "Co-led HPE’s Digital Next Advisory programme in the UK and Ireland for three years. It starts with the customer’s business strategy and uses that to set technology priorities, aligned with customers’ initiatives and goals.",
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
      "I was a global presales specialist for HPE’s storage and data platforms, and worked with large financial services customers.",
    roles: [
      {
        title: "Global Storage Presales Specialist",
        employer: "Hewlett Packard Enterprise",
        period: "Aug 2018 to Feb 2021",
      },
    ],
    highlights: [
      "Lead presales architect for the global investment bank that HPE’s Database Platform as a Service was built for. I set the requirements and success criteria with the development team. HPE later sold it to other customers.",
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
]);

export const economics = typeset({
  title: ["Cheaper tokens,", "bigger bills"],
  paragraphs: [
    "AI usage is measured in tokens. The price of a token keeps falling, but organisations use far more of them, so the total bill can still rise. Tokenomics is the economics of running AI at that scale.",
    "I spearheaded HPE’s UKIMEA point of view and presentation materials on the subject. They became the basis for assets across HPE, and I’ve presented HPE’s point of view on Tokenomics at multiple industry events.",
  ],
  quote: {
    text: "…whose insights on Tokenomics helped inspire many of the ideas explored in this article.",
    source: "Aaron Lamond, HPE Developer Portal, July 2026",
    linkLabel: "Read the article",
    href: "https://developer.hpe.com/blog/tokenomics-understanding-the-economics-of-enterprise-ai/",
  },
} as const);

/** The working figure beside the text on tokenomics. The numbers in it are only an example. */
export const tokenFigure = {
  /** Printed on top of the two stacks. The second also says how many times as many tokens it holds. */
  today: "Today",
  tokens: "tokens",
  todaysBill: "Today’s bill",
  /** Under the second stack. `times` compares the new bill with today’s: 2 is double. */
  bill: (times: number) => {
    if (times === 1) return "The same bill as today";
    return times > 1 ? `${times} times today’s bill` : `${Math.round((1 - times) * 100)}% less than today’s bill`;
  },
  price: "Price per token",
  priceValue: (percentLower: number) => (percentLower === 0 ? "same as today" : `${percentLower}% lower`),
  use: "Tokens used",
  useValue: (times: number) => (times === 1 ? "same as today" : `${times} times as many`),
  explanation:
    "The height of a stack is the bill. Cheaper tokens make each layer thinner, and using more tokens adds layers. These numbers are only an example, so move the sliders and try your own.",
} as const;

/** Presenting as part of the job: executives and customers first, then conferences and events. */
export const presenting = typeset({
  title: "Presenting",
  introduction:
    "Explaining technology is part of my job, whether that means a proposal to a bank’s C‑suite or a breakout session at a conference.",
  people: {
    title: "Executives, customers, partners and colleagues",
    items: [
      "Presented to managing directors, senior vice presidents and C‑suite leaders at several of HPE’s largest European investment banking customers.",
      "Led multiple AI workshops with customers, including major UK financial institutions and telecoms companies, and Private Cloud AI enablement sessions for partners.",
      "Designed, built and delivered more than 10 Digital Next Advisory sessions with customers on their digital transformation.",
      "Held more than 20 digital transformation sessions with customers at HPE Discover Barcelona in 2024 and 2025.",
      "Presented sessions on Private Cloud AI to HPE’s HPC and AI, compute and storage technical communities.",
      "On the roster for AI discussions at HPE’s Customer Innovation Centre.",
      "Contributor to HPE TechCon, HPE’s flagship internal technical innovation conference, in 2021 and 2024, and abstract reviewer in 2025 and 2026.",
      "Technology mentor on HPE’s Early Careers programme.",
    ],
  },
  events: {
    title: "Conferences and events",
    items: [
      { year: "2026", name: "HPE and NVIDIA AI Roadshow", detail: "AI Tokenomics, at several events" },
      { year: "2026", name: "AI Summit London", detail: "HPE’s point of view on AI Tokenomics" },
      {
        year: "2026",
        name: "HPE TechJam, Vienna",
        detail: "Breakout session at HPE’s European technical conference for employees and partners",
      },
      {
        year: "2025",
        name: "HPE Discover Barcelona",
        detail: "Breakout session at HPE’s European customer conference",
      },
      { year: "2019", name: "VMworld Europe", detail: "Breakout session to around 100 delegates" },
      { year: "2019", name: "Sibos", detail: "Represented HPE at the global financial services conference" },
    ],
  },
  /** The names match the files in public/images/. */
  photos: {
    roadshow: {
      caption: "HPE and NVIDIA AI Roadshow, London, 2026",
      alt: "Simon Goldsmith points to a large screen while presenting to a seated audience, seen from the back of the room through green plants.",
    },
    /** Two portraits side by side, with one caption. */
    techjam: {
      caption: "HPE TechJam, Vienna, 2026",
      closeUp: "Simon Goldsmith speaks into a microphone, with one hand raised to make a point.",
      onStage: "Simon Goldsmith stands on a wooden stage, holding a microphone.",
    },
  },
} as const);

/** About making colleagues’ work easier, and not about writing software. */
export const built = typeset({
  title: ["Ideas that save", "my team time"],
  introduction: [
    "When something slows my colleagues down, I look for a better way. In 2026 that led to two apps for HPE Private Cloud AI (PCAI), recognised by PCAI teams around the world, up to senior vice president level.",
    "One explains the whole platform on a single screen, in customer sessions and on show floors such as GITEX in the Middle East. The other puts everything a customer’s data centre team needs, from power and cooling to every network connection, into documents made for that customer.",
  ],
  /** Drawn to scale from these numbers of minutes. */
  saving: {
    title: "Time to prepare one customer’s documents",
    before: { time: "2 to 3 hours", when: "before", from: 120, to: 180 },
    now: { time: "Under 3 minutes", when: "with Platform Lens", from: 3, to: 3 },
  },
  /** On the front of each tool, and once its screen is open. */
  watch: "Watch it work",
  close: "Close",
  /** The buttons on the screen. */
  play: "Play",
  pause: "Pause",
  again: "Play again",
  /**
   * Each has a silent clip in public/videos/. The parts say what it shows, so nobody has to watch it,
   * and `from` is the second at which each one starts.
   */
  items: [
    {
      id: "solution-on-a-page",
      name: "PCAI Solution on a Page",
      users: "Used by around 200 people",
      seconds: 46.7,
      parts: [
        { from: 0, text: "Build up the whole platform on one screen, layer by layer." },
        { from: 7.2, text: "Open any part when someone asks for more." },
        { from: 9.95, text: "Lift a server’s lid to see the GPUs inside." },
        { from: 18.14, text: "Go deeper on software, security, deployment and more." },
      ],
      /** In the last part, the camera visits one page after another. It ends on all of them, without a name. */
      tags: [
        { from: 20.64, text: "Software" },
        { from: 24.16, text: "Security" },
        { from: 27.68, text: "Networking" },
        { from: 30.48, text: "Deployment" },
        { from: 36.39, text: "Support" },
        { from: 39.51, text: "Managed services" },
        { from: 43.26, text: "" },
      ],
    },
    {
      id: "platform-lens",
      name: "PCAI Platform Lens",
      users: "Used by around 50 specialists",
      seconds: 24.27,
      parts: [
        { from: 0, text: "Choose a size, then see the space, power and cooling it needs." },
        { from: 7.25, text: "See every network and trace the path from GPU to storage." },
        { from: 10.78, text: "Follow each port and cable, on the switches and in 3D." },
        { from: 19.78, text: "Turn it all into a report for the customer." },
      ],
    },
  ],
} as const);

/** Word for word from colleagues’ letters. A gap is marked with three dots, and an added word is in square brackets. */
export const colleagues = typeset({
  title: "What colleagues say",
  quotes: [
    {
      role: "Senior Director",
      place: "Worldwide advisory programme, HPE",
      text: "It is rare … that you encounter someone who has such a powerful combination of technical expertise, storytelling craft and the leadership in front of senior decision makers. And yet Simon has all these qualities in abundance.",
    },
    {
      role: "Account General Manager",
      place: "Financial services, HPE",
      text: "This approach gains him so much credibility that he is a real asset to HPE and to any customer that he engages with. … If I had the choice, I would always, and without hesitation, have Simon on my team.",
    },
    {
      role: "Distinguished Technologist",
      place: "HPE",
      text: "He … has a way of creating a logical approach to complicated situations that allows stakeholders – both internal and external – to see the whole picture … Simon can stand shoulder to shoulder with our best.",
    },
    {
      role: "Director of Corporate Affairs",
      place: "HPE, USA",
      text: "What particularly impressed me was Simon’s dedication to the project and his ability to communicate complex concepts and ideas clearly to all stakeholders. The customer repeatedly expressed how Simon truly understood them, both as individuals and as an organization.",
    },
    {
      role: "Director, Solutions Engineering",
      place: "HPE, India",
      text: "The passion, commitment, ideas and perspective he brings to engagements makes a huge difference … From the beginning as a presales lead, he was able [to] grasp customer challenges and translate them into requirements to build a solution.",
    },
    {
      role: "Intern I mentored",
      place: "HPE Early Careers programme",
      text: "One of the reasons I have enjoyed my mentorship experience with Simon is because of the way he explains complicated concepts in an easy to learn format.",
    },
  ],
} as const);

export const skills = typeset({
  title: "Skills",
  groups: [
    {
      name: "AI",
      items: "Private Cloud AI (HPE and NVIDIA), AI factories (at scale and sovereign), RAG, AI economics (Tokenomics), data centre readiness",
    },
    {
      name: "Infrastructure",
      items: "Storage, compute, hybrid cloud, virtualisation, containers, data protection and recovery",
    },
    {
      name: "Advisory",
      items: "Digital transformation strategy, C‑suite engagement, workshops, business cases, TCO and ROI",
    },
    {
      name: "Sectors",
      items: "Financial services, public sector, security and defence, telecoms, energy",
    },
  ],
} as const);

/** Keep describing these as training courses, as the CV does. */
export const training = typeset({
  title: "Training courses",
  items: [
    { name: "HPE TechPro Badges", detail: "Hybrid cloud, AI, NVIDIA AI and HPE Private Cloud AI", year: "2025, 2026" },
    { name: "CISSP and CCSP", detail: "Information systems and cloud security", year: "2022" },
    { name: "HPE Digital Next Advisory 2.0", detail: "Strategic Digital Advisor", year: "2022" },
    { name: "TOGAF 9.2 Practitioner", detail: "Enterprise architecture", year: "2021" },
  ],
} as const);

export const contact = typeset({
  title: "Get in touch",
  introduction:
    "If you’d like to talk about enterprise AI or AI economics, send me a message.",
  linkedInLabel: "Message me on LinkedIn",
  portraitDescription: "Simon Goldsmith, wearing glasses, a navy suit and a blue tie, smiles at the camera.",
} as const);

/** The form appears once the site has been connected to an email service. See .env.example. */
export const contactForm = typeset({
  name: "Your name",
  email: "Your email address",
  message: "Message",
  cv: "Please send me your CV",
  send: "Send message",
  sending: "Sending…",
  privacy:
    "I’ll only use your details to reply to you. Resend, the service that emails me your message, keeps a copy for 30 days.",
  sentTitle: "Message sent",
  sentText: (name: string, email: string) => `Thank you, ${name}. I’ll reply to ${email}.`,
  another: "Send another message",
  leaveEmpty: "Leave this box empty",
  problems: {
    name: "Enter your name.",
    email: "Enter your full email address, such as name@example.com.",
    message: "Write a message, or tick the box to ask for my CV.",
    tooLong: (limit: number) => `Shorten this to ${limit.toLocaleString("en-GB")} characters or fewer.`,
    tooMany: "This form can’t take any more messages right now. Wait ten minutes, or message me on LinkedIn.",
    failed: "Your message wasn’t sent, because something went wrong on this site. Try again, or message me on LinkedIn.",
    lost: "Your message may not have been sent. Check your connection and try again. If that doesn’t work, message me on LinkedIn.",
  },
} as const);

/** For an address that doesn’t exist, such as one that was mistyped. */
export const notFound = {
  title: ["This page", "doesn’t exist"],
  text: "The link may be old, or the address mistyped.",
  action: "Go to the home page",
} as const;

export const footer = {
  disclaimer: "The views on this website are my own personal opinions only.",
} as const;

/**
 * The words around the posts: the list of them, and what frames each one. The posts themselves are
 * in src/content/posts, one folder each.
 */
export const blog = typeset({
  title: ["Blog"],
  introduction: "My own view on private, sovereign and hybrid AI.",
  /** For search engines and for links shared elsewhere. */
  description:
    "Simon Goldsmith’s blog on private, sovereign and hybrid AI: what it costs, and what it takes to run your own in the UK and Europe.",
  latest: "Latest post",
  /** On the home page, where the word “blog” has to be said. */
  latestOnHomePage: "Latest blog post",
  earlier: "Earlier posts",
  read: "Read the post",
  allPosts: "All posts",
  /** Under a post, when there is another to go on to. */
  next: "Next post",
  previous: "Previous post",

  /** The facts beside a post. */
  published: "Published",
  updated: "Updated",
  readingTime: (minutes: number) => `${minutes} minute read`,
  length: "Length",
  topic: "Topic",
  contents: "On this page",
  inBrief: "In brief",
  draft: "Draft. Not published.",

  /** Sources, and the card that opens from a number in the text. */
  sources: "Sources",
  sourceCount: (count: number) => (count === 1 ? "1 source" : `${count} sources`),
  lastChecked: (date: string) => `last checked ${date}`,
  sourceNumber: (number: number, title: string) => `Source ${number}: ${title}`,
  card: {
    published: "Published",
    checked: "Checked",
    where: "Where",
    interest: "Sells",
    open: "Open the source",
  },
  kinds: {
    survey: "Survey",
    standard: "Standard or regulation",
    official: "Government or regulator",
    research: "Independent research",
    analyst: "Analyst report",
    adviser: "Adviser or consultancy",
    press: "Press",
    vendor: "Vendor",
    practitioner: "Practitioner",
  } satisfies Record<SourceKind, string>,

  corrections: "Changes since this was published",
  feedTitle: "Simon Goldsmith’s blog",
  feed: "Follow by RSS",

  topics: {
    infrastructure: {
      name: "Infrastructure",
      covers: "Power, cooling and the buildings that AI runs in",
      colour: "storage",
    },
    economics: {
      name: "Economics",
      covers: "What AI costs to run, and when owning it pays",
      colour: "ai",
    },
    sovereignty: {
      name: "Sovereignty",
      covers: "Who controls the data, the models and the off switch",
      colour: "data",
    },
    strategy: {
      name: "Strategy",
      covers: "Where AI fits in an organisation, and how to get it into use",
      colour: "advisory",
    },
  } satisfies Record<TopicId, Topic>,
} as const);
