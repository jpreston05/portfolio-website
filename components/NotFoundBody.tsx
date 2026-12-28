"use client";

import { usePathname } from "next/navigation";
import { ErrorView } from "@/components/ErrorView";
import { c } from "@/components/palette";

/* The 404 copy names the path that was asked for, which needs the client. */
export const NotFoundBody = () => {
  const path = usePathname();
  return (
    <ErrorView code="404" title="Page not found.">
      Nothing lives at <span style={{ color: c.text }}>{path}</span>. It may have
      moved, or the link had a typo. Here are the pages that do exist.
    </ErrorView>
  );
};
