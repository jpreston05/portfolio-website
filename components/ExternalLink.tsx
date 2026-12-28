"use client";

import { motion } from "framer-motion";
import { FiArrowUpRight } from "react-icons/fi";
import { EASE_SNAPPY } from "@/lib/motion";
import { c } from "@/components/palette";

/* An off-site text link ("GitHub ↗", "aeroqual.com ↗"): opens in a new tab,
   lifts and brightens on hover. Shared by project cards, project pages and
   timeline entries. */
export const ExternalLink = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <motion.a
    href={href}
    target="_blank"
    rel="noreferrer"
    whileHover={{ y: -2, color: c.text }}
    transition={{ duration: 0.2, ease: EASE_SNAPPY }}
    className="inline-flex items-center gap-1 rounded-md text-sm font-medium text-muted"
  >
    {children}
    <FiArrowUpRight aria-hidden />
  </motion.a>
);
