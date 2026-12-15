"use client";

import { useEffect } from "react";
import { Background } from "@/components/Background";
import { ErrorView } from "@/components/ErrorView";
import { fontVars } from "@/lib/fonts";
import "./globals.css";

/* Last resort: an error in the root layout itself (SiteChrome, the preloader).
   It replaces the whole document, so no nav or rail: just the grain, the
   fonts and a centred message. Only shows in production builds. */

export default function GlobalError({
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
    <html lang="en" className={fontVars}>
      <body className="font-sans">
        <title>Something broke | Jack Preston</title>
        <Background />
        <main className="relative z-10 mx-auto flex min-h-screen w-full max-w-[800px] items-center px-6">
          <ErrorView
            code="500"
            title="Something broke."
            onRetry={reset}
            detail={error.digest ? `Error reference: ${error.digest}` : undefined}
          >
            The whole site failed to load, which is on me, not you. Try again, and if
            it keeps happening, let me know and I&apos;ll fix it.
          </ErrorView>
        </main>
      </body>
    </html>
  );
}
