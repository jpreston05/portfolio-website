/* The /changelog page, the easter egg behind the footer's "Updated <date>".
   One entry per day of work, NEWEST FIRST: the footer reads its date from the
   first entry, so add new days at the TOP. The page groups days into one card
   per month. A short title and a few first-person lines each; no em dashes. */

export type Release = {
  date: string; // ISO day, YYYY-MM-DD
  title: string;
  changes: string[];
};

export const changelog: Release[] = [
  {
    date: "2026-12-28",
    title: "Room for unfinished work",
    changes: [
      "The projects page can now show what I'm building and planning, kept apart from what's finished",
      "The intro starts sooner on slow phones, pauses less, and lands on the nav logo even if you skip it",
      "The contact form has labels that stay put while you type",
    ],
  },
  {
    date: "2026-12-24",
    title: "Docked nav and a gliding hero",
    changes: [
      "On big screens the nav docks into a bar above the card, so it never covers the page and the content gets the full height",
      "The hero collapse is one smooth glide that never stops halfway, whether you scroll, press the arrow or tap Home",
      "Leaving home from the big hero glides the card into place while the next page slides in beside it",
      "Phones open Home at the top instead of jumping past the hero",
      "The name on the card no longer twitches when you switch pages",
      "Removed the message box's resize handle, which never worked",
      "Added this changelog",
    ],
  },
  {
    date: "2026-12-19",
    title: "Timeline and projects glow-up",
    changes: [
      "Timeline entries got logos, tags, photos, links and a Now marker for what I'm doing at the moment",
      "Project pages show screenshots one at a time instead of a crowded grid",
      "My two featured projects get a pink ring on the projects page",
      "More Lobster Pink across the cards, and even spacing between the nav items",
      "Self-hosted the heading font so it loads cleanly",
    ],
  },
  {
    date: "2026-12-15",
    title: "Search and safety nets",
    changes: [
      "Proper page titles, a sitemap and structured data, so search results show more than just \"Portfolio\"",
      "Branded 404 and error pages",
      "Added privacy-friendly analytics",
      "Updated my transcript and GPA",
    ],
  },
  {
    date: "2026-11-28",
    title: "A hero that doesn't stutter",
    changes: [
      "Rebuilt the hero collapse with transforms and a clip instead of resizing, so it stays smooth in Safari",
      "Pinned the left rail in place instead of making it sticky, which Safari also struggled with",
      "Home no longer flashes its content before the hero is ready",
    ],
  },
  {
    date: "2026-11-27",
    title: "New type",
    changes: [
      "Switched to Cal Sans for headings and Hanken Grotesk for everything else",
      "Re-made the site icon and the link preview image in the new fonts",
      "The big hero sizes itself to your screen so its buttons always fit",
      "Short screens shrink the docked card to fit, and tall ones get bigger buttons",
    ],
  },
  {
    date: "2026-11-26",
    title: "Flatter edges",
    changes: [
      "Swapped the 3D card effect for flat hairline edges, which felt more honest",
      "Reworked the hero layout",
    ],
  },
  {
    date: "2026-11-24",
    title: "Housekeeping",
    changes: [
      "Noted on my timeline that I stepped down from WDCC",
      "Refreshed the LeetCode Tracker card",
    ],
  },
  {
    date: "2026-11-16",
    title: "Spellcheck",
    changes: ["Fixed a handful of spelling mistakes"],
  },
  {
    date: "2026-11-13",
    title: "Restyle, part two",
    changes: [
      "Restyled the contact page",
      "Moved the footer into the right column so the card stays pinned to the very end",
      "Squircles instead of circles for the small shapes",
      "More breathing room between the nav and the content",
      "Tried a 3D lift on the cards (it didn't last)",
    ],
  },
  {
    date: "2026-11-12",
    title: "Restyle",
    changes: [
      "Restyled the home and timeline pages",
      "The hero card now sits on every page as the left rail",
      "Added the status chip saying what I'm looking for",
      "New fonts, a new scroll indicator and a clearer call to action",
    ],
  },
  {
    date: "2026-07-25",
    title: "LeetCode Tracker goes live",
    changes: ["Linked the live LeetCode Tracker site from its card"],
  },
  {
    date: "2026-07-23",
    title: "Intro everywhere",
    changes: ["The intro now plays on your first visit to any page, not just home"],
  },
  {
    date: "2026-07-20",
    title: "LeetCode Tracker",
    changes: [
      "Added LeetCode Tracker to my projects, with screenshots",
      "Fixed images overflowing on projects with lots of them",
      "Updated my CV and transcript with my latest results",
    ],
  },
  {
    date: "2026-07-15",
    title: "Tech stack fixes",
    changes: ["Corrected what's listed in my tech stack"],
  },
  {
    date: "2026-07-11",
    title: "Works on more devices",
    changes: [
      "More project images",
      "Better behaviour across phones and tablets",
      "Fixed swiping through screenshots and the project hover",
    ],
  },
  {
    date: "2026-07-10",
    title: "Polish",
    changes: ["Hover effects on everything you can click", "A round of small fixes"],
  },
  {
    date: "2026-07-07",
    title: "Site icon",
    changes: ["Added the JP. icon for browser tabs", "Updated the timeline"],
  },
  {
    date: "2026-07-06",
    title: "About me",
    changes: [
      "Added the About me card to home",
      "Overhauled the project images",
      "Updated my CV",
    ],
  },
  {
    date: "2026-07-05",
    title: "CV and transcript",
    changes: [
      "My CV and transcript can be downloaded from the card",
      "Added images to some projects",
      "The footer always sits at the bottom of the page",
    ],
  },
  {
    date: "2026-07-03",
    title: "Projects and timeline pages",
    changes: [
      "Added the projects page and the timeline page",
      "Poster-sized type on the big hero, with its lines fading in one by one",
      "Added the scroll cue under the hero",
    ],
  },
  {
    date: "2026-07-02",
    title: "The pink card",
    changes: [
      "The hero now dyes from carbon to Lobster Pink as it docks",
      "A film-grain background in place of flat colour",
      "Cards lost their borders and separate by tone instead",
    ],
  },
  {
    date: "2026-06-30",
    title: "The intro",
    changes: [
      "Added the intro, where my name folds into JP. and glides into the nav",
      "The nav became a floating dock",
    ],
  },
  {
    date: "2026-06-26",
    title: "The first collapse",
    changes: ["The hero card collapses into the left rail as you scroll"],
  },
  {
    date: "2026-06-25",
    title: "New layout",
    changes: ["Laid out the two-column frame the site still uses"],
  },
  {
    date: "2026-06-13",
    title: "Moved to Next.js",
    changes: ["Migrated the site from Vite to Next.js, ready for more than one page"],
  },
  {
    date: "2026-05-29",
    title: "Picked it back up",
    changes: ["Came back to the site after a semester away"],
  },
  {
    date: "2025-11-17",
    title: "The foundations",
    changes: ["Added a first projects section", "Fixed a slow first load"],
  },
  {
    date: "2025-11-16",
    title: "First hero",
    changes: ["Built the first hero section and changed up the colour scheme"],
  },
  {
    date: "2025-11-15",
    title: "A nav bar",
    changes: ["Added the first nav bar"],
  },
  {
    date: "2025-11-14",
    title: "Started building",
    changes: ["Set up the project and had a first go at the styling"],
  },
  {
    date: "2025-06-29",
    title: "Hello, world",
    changes: ["Created the repo. Then didn't touch it for five months"],
  },
];

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTHS_LONG = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

// Fixed month names, not toLocaleDateString: server and client must agree.
const parts = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return { y, m: m - 1, d };
};

/** "24 Dec" */
export const dayLabel = (iso: string) => {
  const { m, d } = parts(iso);
  return `${d} ${MONTHS[m]}`;
};

/** "24 Dec 2026" (the footer's "Updated" date) */
export const fullLabel = (iso: string) => `${dayLabel(iso)} ${parts(iso).y}`;

/** Releases grouped by month, newest first: [{ month: "December 2026", releases }] */
export const byMonth = (releases: Release[] = changelog) => {
  const groups: { key: string; month: string; releases: Release[] }[] = [];
  for (const r of releases) {
    const key = r.date.slice(0, 7);
    let g = groups.at(-1);
    if (g?.key !== key) {
      const { y, m } = parts(r.date);
      g = { key, month: `${MONTHS_LONG[m]} ${y}`, releases: [] };
      groups.push(g);
    }
    g.releases.push(r);
  }
  return groups;
};
