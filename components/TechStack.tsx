"use client";

import { Label } from "@/components/Label";
import { SectionCard } from "@/components/SectionCard";
import { c } from "@/components/palette";

const groups = [
  { label: "Languages", items: ["Java", "Python", "C#", "C", "JavaScript", "SQL", "MATLAB"] },
  { label: "Web", items: ["React", "Next.js", "HTML", "CSS"] },
  { label: "Tools", items: ["Git", "Linux", "Figma"] },
];

export const TechStack = () => (
  <SectionCard id="tech" title="Tech stack">
    {/* Each group is its own sub-box (surface2 + the neutral ring), like the
        featured project cards; the chips inside drop to the dark chip tone
        (as on timeline tags) so they still read against it. Flat: they
        aren't clickable. */}
    <div className="flex flex-col gap-3">
      {groups.map((g) => (
        <div key={g.label} className="depth-ring rounded-xl p-4" style={{ background: c.surface2 }}>
          <Label>{g.label}</Label>
          <div className="flex flex-wrap gap-2">
            {g.items.map((item) => (
              <span
                key={item}
                className="rounded-lg px-3 py-1.5 text-sm"
                style={{ background: c.bg, color: c.muted }}
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  </SectionCard>
);
