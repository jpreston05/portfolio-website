import type { Metadata } from "next";
import { NotFoundBody } from "@/components/NotFoundBody";

/* Any unmatched URL (and notFound() from /projects/[slug]). Renders inside the
   shared frame, so the nav and the docked rail stay. */

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return <NotFoundBody />;
}
