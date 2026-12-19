/* Single source of truth for the /timeline page. Mirrors lib/projects.ts: a
   typed array + a label map + a derived helper. Entries are reverse-chronological
   (newest first). `category` drives the tab filter; jobs live under "career" so
   they don't clutter the University / High School life phases. The default
   "Overview" tab is the ordered slug list OVERVIEW at the bottom of this file.
   `detail` is a short, human paragraph revealed on expand; omit it and the row
   renders static (no expand affordance). Keep the voice warm and first-person;
   this is a story, not a CV. Every other field is optional and renders nothing
   when empty: `logo` (else an initials tile), `tags`, `media` (photos shown when
   expanded, so they need a `detail`), `link` and `now` (an ongoing entry). */

/* An org logo in public/timeline/. `kind`: "icon" is a full-bleed square app
   icon (fills the tile), "mark" is a transparent logo that sits on an
   off-white tile, so it must read on light. */
export type Logo = { src: string; kind: "icon" | "mark" };

const LOGOS = {
  marops: { src: "/timeline/marops.png", kind: "icon" },
  aeroqual: { src: "/timeline/aeroqual.png", kind: "icon" },
  wbopCouncil: { src: "/timeline/wbop-council.svg", kind: "mark" },
  uoa: { src: "/timeline/uoa.svg", kind: "mark" },
  sesa: { src: "/timeline/sesa.png", kind: "icon" },
  wdcc: { src: "/timeline/wdcc.png", kind: "icon" },
  redBull: { src: "/timeline/red-bull.png", kind: "mark" },
  katikati: { src: "/timeline/katikati-college.png", kind: "mark" },
  waihiBeachChemist: { src: "/timeline/waihi-beach-chemist.png", kind: "icon" },
  // Drawn for this site after the shop's sign (blue panel, red fish, yellow lettering).
  wilsonRoad: { src: "/timeline/wilson-road-fish-shop.svg", kind: "icon" },
} satisfies Record<string, Logo>;

export type TimelineCategory = "university" | "highschool" | "career";

export type Milestone = {
  slug: string;
  category: TimelineCategory;
  when: string; // friendly date label
  title: string;
  org?: string;
  blurb: string; // one-liner shown collapsed
  detail?: string; // a sentence or two revealed on expand; omit ⇒ not expandable
  // 2-3 one-line bullets (what you built, one number, the stack). Shown on the
  // home Experience card for the latest role; omit and `detail` shows instead.
  highlights?: string[];
  logo?: Logo; // omit ⇒ an initials tile (from `org`, or `fallback`)
  fallback?: string; // tile text when there's no logo and `org` isn't an org
  tags?: string[]; // skills / tech chips on the card
  media?: { src: string; alt: string }[]; // photos, shown when expanded
  link?: { href: string; label: string }; // external site or an internal path
  now?: boolean; // ongoing: a "Now" chip and a ringed rail marker
};

export const CATEGORY_LABELS: Record<TimelineCategory, string> = {
  university: "University",
  highschool: "High School",
  career: "Career",
};

export const milestones: Milestone[] = [
  // ── Career ────────────────────────────────────────────────────────────────
  {
    slug: "marops",
    category: "career",
    when: "Summer 2026–27",
    title: "Summer Intern",
    org: "Marops",
    blurb: "Just started: my second summer in a software team.",
    logo: LOGOS.marops,
    link: { href: "https://www.marops.net/", label: "marops.net" },
    now: true,
  },
  {
    slug: "aeroqual",
    category: "career",
    when: "Summer 2025–26",
    title: "Cloud Intern",
    org: "Aeroqual",
    blurb: "My first real software job: a summer on a live cloud platform.",
    logo: LOGOS.aeroqual,
    tags: ["C#", "CI/CD pipelines", "Cloud"], // DRAFT: from the detail copy; edit
    link: { href: "https://www.aeroqual.com/", label: "aeroqual.com" },
    detail:
      "I spent the summer on Aeroqual's cloud team, getting my first taste of production engineering: modernising older C# code, making the build pipelines more reliable, and learning just how much care goes into software people actually depend on.",
  },
  {
    slug: "waihi-beach-chemist",
    category: "career",
    when: "Summers, 2021–25",
    title: "Retail Assistant",
    org: "Waihi Beach Chemist",
    blurb: "The little pharmacy job back home I kept coming back to each summer.",
    logo: LOGOS.waihiBeachChemist,
  },
  {
    slug: "wbop-council",
    category: "career",
    when: "Summer 2022–23",
    title: "Engineering Services Student",
    org: "Western Bay of Plenty District Council",
    blurb: "Bug testing the council's new SCADA system under their software engineer.",
    logo: LOGOS.wbopCouncil,
    tags: ["SCADA", "Testing"], // DRAFT: from the detail copy; edit
    link: { href: "https://www.westernbay.govt.nz/", label: "westernbay.govt.nz" },
    detail:
      "Working under the council's software engineer, I spent the summer bug testing their new SCADA system, tracking down issues before it went live. It was my first proper taste of software work, and a big part of what pulled me toward engineering.",
  },
  {
    slug: "wilson-road-fish-shop",
    category: "career",
    when: "2019–23",
    title: "First job",
    org: "Wilson Road Fish Shop",
    blurb: "Where it all started: my very first job, back in Waihi Beach.",
    logo: LOGOS.wilsonRoad,
  },

  // ── University ──────────────────────────────────────────────────────────────
  {
    slug: "sesa-vp",
    category: "university",
    when: "2027",
    title: "Vice President, SESA",
    org: "Software Engineering Students Association",
    blurb: "Stepping up from Social Coordinator to help lead the association for 2027.",
    logo: LOGOS.sesa,
    link: { href: "https://sesa.org.nz/", label: "sesa.org.nz" },
    now: true,
  },
  {
    slug: "wdcc",
    category: "university",
    when: "2025–26",
    title: "Industry Executive, WDCC",
    org: "Web Development & Consulting Club",
    blurb: "Connected students with industry through talks and workshops.",
    logo: LOGOS.wdcc,
    tags: ["Events", "Presenting"], // DRAFT: from the detail copy; edit
    link: { href: "https://www.wdcc.co.nz/", label: "wdcc.co.nz" },
    detail:
      "I helped put on the events that bridged students and industry, and even got up to present at our Web3 workshop, which I designed the deck for and thoroughly enjoyed running. I stepped down at the end of 2026 to focus on my role as Vice President of SESA.",
  },
  {
    slug: "sesa",
    category: "university",
    when: "2025–26",
    title: "Social Coordinator, SESA",
    org: "Software Engineering Students Association",
    blurb: "Running the social side of the software engineering cohort.",
    logo: LOGOS.sesa,
    detail:
      "I plan the events that bring our year group together. The highlight so far was pulling off a Board Games Night that drew a great crowd.",
  },
  {
    slug: "conjoint",
    category: "university",
    when: "2025",
    title: "Picked up a commerce conjoint",
    org: "University of Auckland",
    blurb: "Added a BCom in Finance & Management alongside engineering.",
    logo: LOGOS.uoa,
    detail:
      "In my second year I took on a conjoint, a BCom in Finance & Management next to my engineering degree, to pair building things with understanding the business around them.",
  },
  {
    slug: "anniversary-scholarship",
    category: "university",
    when: "2024",
    title: "140th Anniversary Scholarship",
    org: "University of Auckland",
    blurb: "A $5,000 scholarship from the university for academic performance.",
    logo: LOGOS.uoa,
  },
  {
    slug: "red-bull-trolley",
    category: "university",
    when: "2024–25",
    title: "Head of Design, “The Flopper”",
    org: "Red Bull Trolley Grand Prix",
    blurb: "I designed a giant drivable jandal for a national billy-cart race.",
    logo: LOGOS.redBull,
    tags: ["Product design"], // DRAFT: edit
    link: { href: "/projects#red-bull", label: "See the project" },
    media: [
      { src: "/projects/red-bull/initial_drawing1.webp", alt: "My first sketch of The Flopper, a trolley shaped like a giant jandal" },
      { src: "/projects/red-bull/trol1.webp", alt: "The bare steel frame with the seat and steering fitted" },
      { src: "/projects/red-bull/side1.webp", alt: "Wooden supports going on for the jandal-shaped body" },
      { src: "/projects/red-bull/team_pic.webp", alt: "Our team with the finished Flopper under the event tent" },
    ],
    detail:
      "I led the design of “The Flopper”, a gravity racer shaped like a giant jandal. I wanted something unmistakably Kiwi that no one had brought to the competition before, and quick enough to actually hold its own on the track.",
  },
  {
    slug: "uoa-start",
    category: "university",
    when: "2024 – now",
    title: "Started Engineering at Auckland",
    org: "University of Auckland",
    blurb: "Began my engineering degree, the goal I'd had since high school.",
    logo: LOGOS.uoa,
    link: { href: "https://www.auckland.ac.nz/", label: "auckland.ac.nz" },
    now: true,
    detail:
      "I came in through Auckland's general first-year engineering before specialising into Software Engineering, the part I'd been most excited about all along.",
  },

  // ── High School ─────────────────────────────────────────────────────────────
  {
    slug: "katikati-college",
    category: "highschool",
    when: "2023",
    title: "Finished at Katikati College",
    org: "Proxime Accessit · Prefect",
    blurb: "Left school as runner-up dux, a prefect, and hockey vice-captain.",
    logo: LOGOS.katikati,
    link: { href: "https://www.katikaticollege.school.nz/", label: "katikaticollege.school.nz" },
    detail:
      "I gave high school everything I had, finishing as Proxime Accessit (runner-up dux), a prefect, and vice-captain of the 1st XI hockey team.",
  },
  {
    slug: "ncea",
    category: "highschool",
    when: "2021–23",
    title: "NCEA with Excellence",
    org: "Katikati College",
    blurb: "Excellence endorsements across all three years of NCEA.",
    logo: LOGOS.katikati,
  },
  {
    slug: "discovered-programming",
    category: "highschool",
    when: "~2020",
    title: "Found programming",
    org: "Year 10",
    blurb: "Built my first website and, pretty much on the spot, knew this was it.",
    fallback: "</>",
    detail:
      "Around Year 10 I taught myself HTML and CSS and put together my first website. Somewhere between that and my first lines of Java, it clicked that software was what I wanted to do, and I haven't looked back since.",
  },
];

// The Overview tab: a curated cross-section, shown in THIS order (not the
// array order above), so the headline items can lead regardless of category.
const OVERVIEW = [
  "sesa-vp",
  "marops",
  "aeroqual",
  "anniversary-scholarship",
  "uoa-start",
];

export const overviewMilestones = OVERVIEW.flatMap(
  (slug) => milestones.find((m) => m.slug === slug) ?? []
);

// The role shown on the home Experience card. Explicit rather than "newest
// career entry" so a role that has only just started (no story yet) doesn't
// take the card over. Point this at the new slug once it has a `detail`.
const HOME_EXPERIENCE = "aeroqual";
export const latestRole = milestones.find((m) => m.slug === HOME_EXPERIENCE);
