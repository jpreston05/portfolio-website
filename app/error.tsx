"use client";

import { useEffect } from "react";
import { ErrorView } from "@/components/ErrorView";

/* A runtime error in a route. The shared frame (nav, rail, footer) survives;
   only the right column is replaced. reset() re-renders the segment. */

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <ErrorView
      code="500"
      title="Something broke."
      onRetry={reset}
      detail={error.digest ? `Error reference: ${error.digest}` : undefined}
    >
      That one&apos;s on me, not you. Try again, and if it keeps happening, let me
      know and I&apos;ll fix it.
    </ErrorView>
  );
}
