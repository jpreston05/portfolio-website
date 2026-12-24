import type { Metadata } from "next";
import { SectionCard } from "@/components/SectionCard";
import { c } from "@/components/palette";
import { byMonth, dayLabel } from "@/lib/changelog";

/* /changelog — the easter egg behind the footer's "Updated <date>". Renders
   the right column only; SiteChrome owns the frame (rail + footer). Not in
   the sitemap or the nav: it's meant to be found. One card per month, a row
   per day inside it (date column | title + bullets, like home's What's new). */

export const metadata: Metadata = {
  title: "Changelog",
  description: "Every notable change to Jack Preston's portfolio, newest first.",
  alternates: { canonical: "/changelog" },
};

export default function ChangelogPage() {
  return (
    <div className="w-full">
      <header className="mb-8">
        <h1
          className="font-display text-3xl font-bold tracking-tight sm:text-4xl"
          style={{ color: c.text }}
        >
          Changelog<span style={{ color: c.accent }}>.</span>
        </h1>
        <p className="mt-2 max-w-[60ch] text-sm leading-relaxed" style={{ color: c.muted }}>
          You found it. Everything I&apos;ve changed on this site, newest first.
        </p>
      </header>

      <div className="flex flex-col gap-6 lg:gap-8">
        {byMonth().map((g) => (
          <SectionCard key={g.key} title={g.month}>
            <ol>
              {g.releases.map((r, i) => (
                <li
                  key={r.date}
                  className="grid gap-1 py-5 first:pt-0 last:pb-0 sm:grid-cols-[72px_1fr] sm:gap-4"
                  style={i > 0 ? { borderTop: `1px solid ${c.line}` } : undefined}
                >
                  <time
                    dateTime={r.date}
                    className="text-sm tabular-nums sm:pt-px"
                    style={{ color: c.muted }}
                  >
                    {dayLabel(r.date)}
                  </time>
                  <div>
                    <h3 className="text-base font-semibold" style={{ color: c.text }}>
                      {r.title}
                    </h3>
                    <ul className="mt-2 flex flex-col gap-1.5">
                      {r.changes.map((line) => (
                        <li
                          key={line}
                          className="flex gap-3 text-sm leading-relaxed"
                          style={{ color: c.muted }}
                        >
                          <span
                            aria-hidden
                            className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full"
                            style={{ background: c.accent }}
                          />
                          {line}
                        </li>
                      ))}
                    </ul>
                  </div>
                </li>
              ))}
            </ol>
          </SectionCard>
        ))}
      </div>
    </div>
  );
}
