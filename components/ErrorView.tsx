"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { FiArrowRight, FiRefreshCw } from "react-icons/fi";
import { ArrowLink } from "@/components/ArrowLink";
import { c } from "@/components/palette";
import { EASE_SNAPPY } from "@/lib/motion";

const MotionLink = motion.create(Link);

/* Shared body of the error pages (not-found, error, global-error): a big code,
   a title, a line of copy, one primary action and a column of ways out. Renders
   right-column content only, like any page. */

const WAYS_OUT = [
  { href: "/projects", label: "Projects" },
  { href: "/timeline", label: "Timeline" },
  { href: "/contact", label: "Let's talk" },
];

const HOVER = { y: -2, filter: "brightness(1.08)" };
const TAP = { scale: 0.97 };
const TRANSITION = { duration: 0.2, ease: EASE_SNAPPY };
const CTA = "depth-cta inline-flex h-11 items-center gap-2 rounded-xl px-5 text-sm font-semibold";

type Props = {
  code: string; // the big number/word ("404", "500")
  title: string;
  children: React.ReactNode; // the explanatory line
  onRetry?: () => void; // set ⇒ the primary action is "Try again"
  detail?: string; // small print, e.g. an error digest
};

export const ErrorView = ({ code, title, children, onRetry, detail }: Props) => (
  <motion.section
    className="flex min-h-[60vh] flex-col justify-center"
    initial={{ opacity: 0, y: 8 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4, ease: EASE_SNAPPY }}
  >
    <p
      aria-hidden
      className="font-display text-[clamp(5rem,16vw,9rem)] leading-none tabular-nums"
      style={{ color: c.surface2 }}
    >
      {code}
      <span style={{ color: c.accent }}>.</span>
    </p>
    <h1
      className="font-display mt-4 text-3xl font-bold tracking-tight sm:text-4xl"
      style={{ color: c.text }}
    >
      {title}
    </h1>
    <p className="mt-3 max-w-[52ch] text-base leading-relaxed" style={{ color: c.muted }}>
      {children}
    </p>

    <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
      {onRetry ? (
        <motion.button
          type="button"
          onClick={onRetry}
          whileHover={HOVER}
          whileTap={TAP}
          transition={TRANSITION}
          className={CTA}
          style={{ background: c.accent, color: c.heroInk }}
        >
          <FiRefreshCw aria-hidden />
          Try again
        </motion.button>
      ) : (
        <MotionLink
          href="/"
          whileHover={HOVER}
          whileTap={TAP}
          transition={TRANSITION}
          className={CTA}
          style={{ background: c.accent, color: c.heroInk }}
        >
          Back home
          <FiArrowRight aria-hidden />
        </MotionLink>
      )}
      <nav aria-label="Elsewhere on the site" className="flex flex-wrap gap-x-5 gap-y-2">
        {onRetry && <ArrowLink href="/">Home</ArrowLink>}
        {WAYS_OUT.map((l) => (
          <ArrowLink key={l.href} href={l.href}>
            {l.label}
          </ArrowLink>
        ))}
      </nav>
    </div>

    {detail && (
      <p className="mt-10 text-xs tabular-nums" style={{ color: c.muted }}>
        {detail}
      </p>
    )}
  </motion.section>
);
