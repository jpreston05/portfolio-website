import type { Metadata } from "next";

// The page is a client component, so its metadata lives here.
export const metadata: Metadata = {
  title: "Projects",
  description: "Projects by Jack Preston, a Software Engineering student at the University of Auckland: full-stack apps, hackathon builds and algorithms.",
  alternates: { canonical: "/projects" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
