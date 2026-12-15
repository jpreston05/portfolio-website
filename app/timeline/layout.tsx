import type { Metadata } from "next";

// The page is a client component, so its metadata lives here.
export const metadata: Metadata = {
  title: "Timeline",
  description: "Jack Preston's timeline: career, University of Auckland and high school milestones.",
  alternates: { canonical: "/timeline" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
