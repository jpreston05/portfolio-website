import { c } from "@/components/palette";

/* Small section label ("Highlights", "Languages", "Current GPA"). Body font,
   sentence case. The site uses no monospace anywhere. `as="h2"` where the
   label is the only title its card has. */
export const Label = ({
  children,
  className = "mb-2",
  as: Tag = "p",
}: {
  children: React.ReactNode;
  className?: string;
  as?: "p" | "h2";
}) => (
  <Tag className={`text-xs font-semibold ${className}`} style={{ color: c.muted }}>
    {children}
  </Tag>
);
