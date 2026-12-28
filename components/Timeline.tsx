"use client";

import { useId, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { FiChevronDown } from "react-icons/fi";
import { ArrowLink } from "@/components/ArrowLink";
import { ExternalLink } from "@/components/ExternalLink";
import { FilterSelect } from "@/components/FilterSelect";
import { Lightbox } from "@/components/Lightbox";
import { c } from "@/components/palette";
import { EASE_SNAPPY } from "@/lib/motion";
import { initials } from "@/lib/projects";
import {
  CATEGORY_LABELS,
  milestones,
  overviewMilestones,
  type Milestone,
  type TimelineCategory,
} from "@/lib/timeline";

/* The /timeline list: category tabs (Overview = a curated cross-section) over
   a dated rail of entry cards. Each row is [date | rail dot + line | card];
   below sm the date column folds into the card. Each card leads with the org
   logo; tags and a link sit in its foot. An entry with a `detail` expands in
   place (several may be open at once), revealing its photos too; one-liners
   render static. Ongoing (`now`) entries get a "Now" chip and a ringed marker. */

type Tab = "overview" | TimelineCategory;

// Explicit order: most recent life-phase first, after the curated Overview.
const TAB_ORDER: TimelineCategory[] = ["career", "university", "highschool"];
const TABS: { id: Tab; label: string }[] = [
  { id: "overview", label: "Overview" },
  ...TAB_ORDER.map((id) => ({ id, label: CATEGORY_LABELS[id] })),
];

const countFor = (id: Tab) =>
  id === "overview"
    ? overviewMilestones.length
    : milestones.filter((m) => m.category === id).length;

const LIGHT_TILE = c.text;

/* The org logo: a 40px squircle. Full-bleed app icons fill it with nothing
   behind them (some have transparent rounded corners of their own, and a tile
   colour bled through the clip's antialiased edge as a white fringe);
   transparent marks sit on an off-white tile, in full colour. No logo ⇒ the
   org's initials (or `fallback`). Colour-on-light was picked over a dark tile
   and white monochrome. */
const LogoTile = ({ milestone }: { milestone: Milestone }) => {
  const { logo, org, title, fallback } = milestone;
  return (
    <span
      aria-hidden
      className="relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-[10px]"
      style={{ background: logo?.kind === "icon" ? "transparent" : LIGHT_TILE }}
    >
      {logo ? (
        <Image
          src={logo.src}
          alt=""
          fill
          unoptimized
          className={logo.kind === "icon" ? "object-cover" : "object-contain p-1.5"}
          draggable={false}
        />
      ) : (
        <span className="text-xs font-semibold" style={{ color: c.surface }}>
          {fallback ?? initials(org ?? title)}
        </span>
      )}
    </span>
  );
};

const TimelineEntry = ({
  milestone,
  first,
  last,
  showCategory,
  open,
  onToggle,
}: {
  milestone: Milestone;
  first: boolean;
  last: boolean;
  showCategory: boolean; // only on Overview, where categories are mixed
  open: boolean;
  onToggle: () => void;
}) => {
  const reduce = useReducedMotion();
  const titleId = useId();
  const [lightbox, setLightbox] = useState<number | null>(null);
  const { category, when, title, org, blurb, detail, tags, media, link, now } = milestone;
  const expandable = !!detail;
  const photos = expandable ? (media ?? []) : [];
  const hasFoot = !!tags?.length || !!link;

  const Head = (
    <>
      <LogoTile milestone={milestone} />
      <div className="min-w-0 flex-1">
        {/* Category chip (Overview only), "Now", and the date on phones,
            where the date column is hidden. Nothing to show ⇒ the row drops out. */}
        <div
          className={`mb-2 flex flex-wrap items-center gap-x-3 gap-y-1 ${
            showCategory || now ? "" : "sm:hidden"
          }`}
        >
          {showCategory && (
            <span
              className="rounded-md px-2 py-0.5 text-xs font-semibold"
              style={{ background: c.bg, color: c.muted }}
            >
              {CATEGORY_LABELS[category]}
            </span>
          )}
          {now && (
            // Pink stays a 6px dot: pink text-xs on surface would fail AA.
            <span
              className="inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-semibold"
              style={{ background: c.bg, color: c.muted }}
            >
              <span aria-hidden className="size-1.5 rounded-full" style={{ background: c.accent }} />
              Now
            </span>
          )}
          <span className="text-xs sm:hidden" style={{ color: c.muted }}>
            {when}
          </span>
        </div>
        <h2 id={titleId} className="text-lg font-semibold leading-snug" style={{ color: c.text }}>
          {title}
        </h2>
        {org && (
          <p className="mt-0.5 text-sm" style={{ color: c.muted }}>
            {org}
          </p>
        )}
        <p className="mt-1.5 text-sm leading-relaxed" style={{ color: c.muted }}>
          {blurb}
        </p>
      </div>
      {expandable && (
        // Colour lives in classes (not inline style) so the group-hover wins —
        // the chevron lightening is the card's "this expands" hover hint.
        <motion.span
          aria-hidden
          className="mt-0.5 shrink-0 text-lg text-muted transition-colors group-hover:text-ink"
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: reduce ? 0 : 0.25, ease: EASE_SNAPPY }}
        >
          <FiChevronDown />
        </motion.span>
      )}
    </>
  );

  // Expand/collapse motion shared by the detail text and the photo row.
  const reveal = {
    initial: reduce ? { height: "auto" } : { height: 0 },
    animate: { height: "auto" },
    exit: { height: 0 },
    transition: { duration: reduce ? 0 : 0.3, ease: EASE_SNAPPY },
  };

  return (
    <li className="flex gap-4">
      {/* Date column — right-aligned against the rail (sm+). */}
      <p
        className="hidden w-24 shrink-0 pt-[1.3rem] text-right text-xs leading-snug tabular-nums sm:block"
        style={{ color: c.muted }}
      >
        {when}
      </p>

      {/* Rail: line segment above the marker, the squircle marker (same shape
          language as the cards and buttons), line segment below. The
          row's bottom padding is inside this column's height, so the line runs
          unbroken through the gap between cards. Ongoing entries get a ring. */}
      <div aria-hidden className="flex flex-col items-center">
        <span className="h-6 w-0.5" style={{ background: first ? "transparent" : c.line }} />
        <span
          className="h-3 w-3 shrink-0 rounded-[4px]"
          style={{
            background: c.accent,
            ...(now && { outline: `2px solid ${c.accent}`, outlineOffset: 3 }),
          }}
        />
        <span className="w-0.5 flex-1" style={{ background: last ? "transparent" : c.line }} />
      </div>

      <div className={`min-w-0 flex-1 ${last ? "" : "pb-3"}`}>
        {/* The hover lift covers the WHOLE card (the "this expands" signal),
            but the toggle only covers the head + detail: the photos and the
            link are their own controls. The button is an empty layer over the
            text rather than its wrapper, so the title stays a real heading
            (a button flattens everything inside it for screen readers). */}
        <motion.div
          className="rounded-2xl depth-card"
          style={{ background: c.surface }}
          whileHover={expandable ? { backgroundColor: "#39413D" } : undefined} // surface + 5% white, solid so framer never fades the card itself
          transition={{ duration: 0.2, ease: EASE_SNAPPY }}
        >
          {expandable ? (
            <div className={`group relative p-5 ${hasFoot || (open && photos.length) ? "pb-3" : ""}`}>
              <div className="flex items-start gap-4">{Head}</div>
              <AnimatePresence initial={false}>
                {open && (
                  <motion.div className="overflow-hidden" {...reveal}>
                    <p
                      className="max-w-[65ch] pt-3 text-sm leading-relaxed sm:pl-14"
                      style={{ color: c.muted }}
                    >
                      {detail}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
              <button
                type="button"
                aria-expanded={open}
                aria-labelledby={titleId}
                onClick={onToggle}
                className="absolute inset-0 rounded-2xl"
              />
            </div>
          ) : (
            <div className={`flex items-start gap-4 p-5 ${hasFoot ? "pb-3" : ""}`}>{Head}</div>
          )}

          <AnimatePresence initial={false}>
            {open && photos.length > 0 && (
              <motion.div className="overflow-hidden" {...reveal}>
                <ul className={`grid grid-cols-4 gap-2 px-5 sm:pl-[4.75rem] ${hasFoot ? "pb-3" : "pb-5"}`}>
                  {photos.map((m, i) => (
                    <li key={m.src}>
                      <motion.button
                        type="button"
                        aria-label={`View photo: ${m.alt}`}
                        onClick={() => setLightbox(i)}
                        initial="rest"
                        whileHover={reduce ? undefined : "hover"}
                        className="relative block aspect-[16/10] w-full overflow-hidden rounded-lg"
                        style={{ background: c.bg, cursor: "zoom-in" }}
                      >
                        <motion.span
                          className="absolute inset-0 block"
                          variants={{ rest: { scale: 1 }, hover: { scale: 1.05 } }}
                          transition={{ duration: 0.3, ease: EASE_SNAPPY }}
                        >
                          <Image src={m.src} alt="" fill sizes="160px" className="object-cover" draggable={false} />
                        </motion.span>
                      </motion.button>
                    </li>
                  ))}
                </ul>
              </motion.div>
            )}
          </AnimatePresence>

          {hasFoot && (
            <div className="flex flex-wrap items-center gap-2 px-5 pb-5 sm:pl-[4.75rem]">
              {tags?.map((t) => (
                <span
                  key={t}
                  className="rounded-md px-2 py-0.5 text-xs"
                  style={{ background: c.bg, color: c.muted }}
                >
                  {t}
                </span>
              ))}
              {link && (
                <span className="ml-auto pl-2">
                  {link.href.startsWith("/") ? (
                    <ArrowLink href={link.href}>{link.label}</ArrowLink>
                  ) : (
                    <ExternalLink href={link.href}>{link.label}</ExternalLink>
                  )}
                </span>
              )}
            </div>
          )}
        </motion.div>
      </div>

      {photos.length > 0 && (
        <Lightbox
          open={lightbox !== null}
          images={photos.map((m) => m.src)}
          title={title}
          index={lightbox ?? 0}
          onIndex={(n) => setLightbox((n + photos.length) % photos.length)}
          onClose={() => setLightbox(null)}
        />
      )}
    </li>
  );
};

export const Timeline = () => {
  const reduce = useReducedMotion();
  const [tab, setTab] = useState<Tab>("overview");
  // Multiple entries may be open at once, friendlier for scanning. Keyed by
  // slug so it survives a tab switch.
  const [open, setOpen] = useState<Set<string>>(new Set());

  const toggle = (slug: string) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });

  const shown =
    tab === "overview" ? overviewMilestones : milestones.filter((m) => m.category === tab);

  return (
    <div>
      {/* Tab filter — same control as the /projects filter. Phones get a
          dropdown (the tab row doesn't fit); sm+ gets the segmented control
          with the sliding active pill. */}
      <div className="mb-8 sm:hidden">
        <FilterSelect
          options={TABS.map(({ id, label }) => ({ id, label, count: countFor(id) }))}
          value={tab}
          onChange={(id) => setTab(id as Tab)}
          ariaLabel="Filter timeline by category"
          trackBg={c.surface}
        />
      </div>
      <div
        className="depth-track mb-8 hidden gap-1 rounded-2xl p-1.5 sm:inline-flex"
        style={{ background: c.surface }}
      >
        {TABS.map(({ id, label }) => {
          const isActive = tab === id;
          return (
            <motion.button
              key={id}
              type="button"
              aria-pressed={isActive}
              onClick={() => setTab(id)}
              whileHover={{ backgroundColor: "rgba(255,255,255,0.12)" }}
              transition={{ duration: 0.2, ease: EASE_SNAPPY }}
              className="relative rounded-[10px] px-4 py-2 text-sm font-medium"
              style={{ color: isActive ? c.text : c.muted }}
            >
              {isActive && (
                <motion.span
                  layoutId="timeline-tab-pill"
                  className="depth-chip absolute inset-0 rounded-[10px]"
                  style={{ background: c.surface2 }}
                  transition={{ type: "spring", stiffness: 400, damping: 35 }}
                />
              )}
              <span className="relative">
                {label}
                {/* Full-opacity muted — dimming fell under the 4.5:1 AA floor. */}
                <span className="ml-1.5 text-xs" style={{ color: c.muted }}>
                  {countFor(id)}
                </span>
              </span>
            </motion.button>
          );
        })}
      </div>

      {/* Keyed by tab so the list cross-fades on switch; the rail's first/last
          logic (index within `shown`) then never animates mid-transition. */}
      <motion.ol
        key={tab}
        className="flex flex-col"
        initial={reduce ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduce ? 0 : 0.3, ease: EASE_SNAPPY }}
      >
        {shown.map((m, i) => (
          <TimelineEntry
            key={m.slug}
            milestone={m}
            first={i === 0}
            last={i === shown.length - 1}
            showCategory={tab === "overview"}
            open={open.has(m.slug)}
            onToggle={() => toggle(m.slug)}
          />
        ))}
      </motion.ol>
    </div>
  );
};
