"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { c } from "@/components/palette";
import { changelog, fullLabel } from "@/lib/changelog";
import { EASE_SNAPPY } from "@/lib/motion";

const MotionLink = motion.create(Link);

export const Footer = () => {
  return (
    <motion.footer
      className="mt-auto pt-10 text-center text-sm"
      style={{ color: c.muted }}
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
    >
      <p>&copy; {new Date().getFullYear()} Jack Preston. Designed &amp; built in Auckland, New Zealand.</p>
      {/* The changelog easter egg: reads as a plain "last updated" line and
          only hints it's a link on hover (goes accent). */}
      {changelog.length > 0 && (
        <p className="mt-1">
          <MotionLink
            href="/changelog"
            className="rounded-md text-xs tabular-nums"
            whileHover={{ color: c.accent }}
            transition={{ duration: 0.2, ease: EASE_SNAPPY }}
            style={{ color: c.muted }}
          >
            Updated {fullLabel(changelog[0].date)}
          </MotionLink>
        </p>
      )}
    </motion.footer>
  );
};
