"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FilterSelect } from "@/components/FilterSelect";
import { ProjectCard } from "@/components/ProjectCard";
import { c } from "@/components/palette";
import {
  builtProjects,
  CATEGORY_LABELS,
  inProgressProjects,
  plannedProjects,
  type ProjectCategory,
} from "@/lib/projects";
import { EASE_SNAPPY } from "@/lib/motion";

/* The /projects page body: a Built / In the works switch over two views. The
   switch only renders while something is in the works. Each card has id=<slug>,
   so /projects#<slug> lands on it (built projects only: the page always opens
   on Built). */

type View = "built" | "works";
type Filter = "all" | ProjectCategory;
type Option<T extends string> = { id: T; label: string; count: number };

const VIEWS: Option<View>[] = [
  { id: "built", label: "Built", count: builtProjects.length },
  {
    id: "works",
    label: "In the works",
    count: inProgressProjects.length + plannedProjects.length,
  },
];
const HAS_WORKS = VIEWS[1].count > 0;

const FILTERS: Option<Filter>[] = [
  { id: "all", label: "All", count: builtProjects.length },
  ...(Object.keys(CATEGORY_LABELS) as ProjectCategory[]).map((id) => ({
    id,
    label: CATEGORY_LABELS[id],
    count: builtProjects.filter((p) => p.category === id).length,
  })),
];

/* Two columns wherever a column can stay ≥ ~330px: md (no rail yet) and xl
   (rail + room). At lg the rail leaves ~530px, so one column. */
const GRID = "grid gap-6 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2";

/* The segmented control with the sliding active pill. `pillId` must be unique
   per control, or the pill would fly between them. The tighter sm / lg padding
   is what lets both controls share one row at those widths. */
const Segmented = <T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  pillId,
  className,
  fill = false,
}: {
  options: Option<T>[];
  value: T;
  onChange: (id: T) => void;
  ariaLabel: string;
  pillId: string;
  className: string;
  fill?: boolean; // options share the full width equally
}) => (
  <div
    role="group"
    aria-label={ariaLabel}
    className={`depth-track gap-1 rounded-2xl p-1.5 ${className}`}
    style={{ background: c.surface }}
  >
    {options.map(({ id, label, count }) => {
      const isActive = value === id;
      return (
        <motion.button
          key={id}
          type="button"
          aria-pressed={isActive}
          onClick={() => onChange(id)}
          whileHover={{ backgroundColor: "rgba(255,255,255,0.12)" }}
          transition={{ duration: 0.2, ease: EASE_SNAPPY }}
          className="relative whitespace-nowrap rounded-[10px] px-4 py-2 text-sm font-medium sm:px-2.5 md:px-4 lg:px-2.5 xl:px-4"
          style={{ color: isActive ? c.text : c.muted, flex: fill ? 1 : undefined }}
        >
          {isActive && (
            <motion.span
              layoutId={pillId}
              className="depth-chip absolute inset-0 rounded-[10px]"
              style={{ background: c.surface2 }}
              transition={{ type: "spring", stiffness: 400, damping: 35 }}
            />
          )}
          <span className="relative">
            {label}
            {/* Full-opacity muted — the dimmed version fell under the
                4.5:1 AA floor. */}
            <span className="ml-1.5 text-xs" style={{ color: c.muted }}>
              {count}
            </span>
          </span>
        </motion.button>
      );
    })}
  </div>
);

const BuiltGrid = ({ filter }: { filter: Filter }) => {
  const shown =
    filter === "all" ? builtProjects : builtProjects.filter((p) => p.category === filter);

  return (
    <div className={GRID}>
      <AnimatePresence mode="popLayout" initial={false}>
        {shown.map((p) => (
          <ProjectCard key={p.slug} project={p} highlight={p.featured} />
        ))}
      </AnimatePresence>

      {shown.length === 0 && (
        <p className="text-sm" style={{ color: c.muted }}>
          No projects in this category yet.
        </p>
      )}
    </div>
  );
};

const GroupHeading = ({ children }: { children: React.ReactNode }) => (
  <h2 className="mb-3 text-xs font-semibold" style={{ color: c.muted }}>
    {children}
  </h2>
);

const InTheWorks = () => (
  <div className="flex flex-col gap-10">
    {inProgressProjects.length > 0 && (
      <section>
        <GroupHeading>In progress</GroupHeading>
        <div className={GRID}>
          {inProgressProjects.map((p) => (
            <ProjectCard key={p.slug} project={p} heading="h3" />
          ))}
        </div>
      </section>
    )}

    {plannedProjects.length > 0 && (
      <section>
        <GroupHeading>Planned</GroupHeading>
        {/* One per row, title beside the text where there's room, so any
            number of them fills the width. */}
        <ul className="flex flex-col gap-3">
          {plannedProjects.map((p) => (
            <li
              key={p.slug}
              className="depth-ring grid gap-x-6 gap-y-1 rounded-xl px-5 py-4 md:grid-cols-[180px_1fr] lg:grid-cols-1 xl:grid-cols-[180px_1fr]"
              style={{ background: c.surface }}
            >
              <h3 className="text-sm font-semibold leading-relaxed" style={{ color: c.text }}>
                {p.title}
              </h3>
              <p className="text-sm leading-relaxed text-pretty" style={{ color: c.muted }}>
                {p.tagline}
              </p>
            </li>
          ))}
        </ul>
      </section>
    )}
  </div>
);

export const ProjectShowcase = () => {
  const [view, setView] = useState<View>("built");
  const [filter, setFilter] = useState<Filter>("all");

  return (
    <div>
      {/* Phones: a full-width switch, then the categories as a dropdown (the
          pill row doesn't fit). */}
      <div className="mb-8 flex flex-col gap-3 sm:hidden">
        {HAS_WORKS && (
          <Segmented
            options={VIEWS}
            value={view}
            onChange={setView}
            ariaLabel="Show built projects or ones in the works"
            pillId="project-view-pill-phone"
            className="flex"
            fill
          />
        )}
        {view === "built" && (
          <FilterSelect
            options={FILTERS}
            value={filter}
            onChange={(id) => setFilter(id as Filter)}
            ariaLabel="Filter projects by category"
            trackBg={c.surface}
          />
        )}
      </div>

      {/* sm+: one row, categories on the left and the switch on the right. */}
      <div className="mb-8 hidden flex-wrap items-center justify-between gap-3 sm:flex">
        {view === "built" && (
          <Segmented
            options={FILTERS}
            value={filter}
            onChange={setFilter}
            ariaLabel="Filter projects by category"
            pillId="project-filter-pill"
            className="flex"
          />
        )}
        {HAS_WORKS && (
          <Segmented
            options={VIEWS}
            value={view}
            onChange={setView}
            ariaLabel="Show built projects or ones in the works"
            pillId="project-view-pill"
            className="ml-auto flex"
          />
        )}
      </div>

      {view === "built" ? <BuiltGrid filter={filter} /> : <InTheWorks />}
    </div>
  );
};
