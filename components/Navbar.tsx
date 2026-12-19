"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { EASE_SNAPPY } from "@/lib/motion";

/* Floating "dock" nav — a centred pill: monogram + divider + links with a
   sliding active highlight, and a single coral CTA. Every item is a route;
   the active pill follows the pathname. */

const LINKS = [
  { id: "home", label: "Home", href: "/" },
  { id: "projects", label: "Projects", href: "/projects" },
  { id: "timeline", label: "Timeline", href: "/timeline" },
];

const MotionLink = motion.create(Link);

// useLayoutEffect warns during SSR; this client component is still SSR'd.
const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

export const Navbar = ({ brandVisible = true }: { brandVisible?: boolean }) => {
  const pathname = usePathname();
  // "home" only on "/" exactly — on routes without a nav item (e.g. /contact)
  // no pill is active.
  const active =
    pathname === "/"
      ? "home"
      : LINKS.find((l) => l.href !== "/" && pathname.startsWith(l.href))?.id;

  // The active-pill slides by measuring the active item's layout offset and
  // animating transform-x + width on a single persistent element. offsetLeft /
  // offsetWidth are layout metrics, unaffected by window scroll — so unlike a
  // shared-layout (layoutId) FLIP, the slide can't be corrupted by the scroll
  // reset that fires on route navigation.
  // Already on home: "Home" / "JP." scroll back to the very top (the big hero)
  // instead of re-navigating. Arriving from another tab lands docked, so this
  // is the obvious way back up. behavior "auto" follows the CSS (smooth, or
  // instant under reduced motion).
  const toTopIfHome = (e: React.MouseEvent) => {
    if (pathname !== "/") return;
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  const itemRefs = useRef<Record<string, HTMLLIElement | null>>({});
  const [pill, setPill] = useState<{ x: number; width: number } | null>(null);

  const measure = useCallback(() => {
    const el = active ? itemRefs.current[active] : null;
    setPill(el ? { x: el.offsetLeft, width: el.offsetWidth } : null);
  }, [active]);

  // Position before paint on active change; the pill snaps on first mount
  // (initial={false}) and springs only when its value changes while mounted.
  useIsoLayoutEffect(measure, [measure]);

  // Re-measure if the nav reflows (e.g. viewport resize changes wrapping).
  useEffect(() => {
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure]);

  return (
    <motion.nav
      className="fixed left-1/2 top-6 z-[1000] -translate-x-1/2"
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: EASE_SNAPPY }}
    >
      {/* Solid surface dock — same material AND shape language as the section
          cards (rounded-2xl); the links/CTA inside stay pills for hierarchy. */}
      {/* One rhythm: every gap between items equals the dock's padding (4px on
          phones, 8px from sm), so no two neighbours sit closer than the edge. */}
      <div className="flex items-center gap-1 rounded-2xl bg-[#2F3733] p-1.5 depth-dock sm:gap-2 sm:p-2">
        <MotionLink
          href="/"
          onClick={toTopIfHome}
          aria-label="Home, Jack Preston"
          whileHover={{ backgroundColor: "rgba(255,255,255,0.12)" }}
          transition={{ duration: 0.2, ease: EASE_SNAPPY }}
          className="rounded-[10px] px-2 py-2 font-display text-sm font-bold tracking-tight text-[#ECECEA] sm:px-4 sm:text-base"
          style={{ opacity: brandVisible ? 1 : 0 }}
        >
          <span data-brand>
            JP<span style={{ color: "#DB5461" }}>.</span>
          </span>
        </MotionLink>
        <span className="hidden h-6 w-px bg-[#4A524C] sm:block" aria-hidden />

        <ul className="relative flex items-center gap-1 sm:gap-2">
          {/* Sliding active highlight — one persistent element. */}
          {pill && (
            <motion.span
              aria-hidden
              className="depth-chip absolute inset-y-0 left-0 rounded-[10px] bg-[#3A423D]"
              initial={false}
              animate={{ x: pill.x, width: pill.width }}
              transition={{ type: "spring", stiffness: 400, damping: 35 }}
            />
          )}
          {LINKS.map((link) => {
            const isActive = active === link.id;
            return (
              <li
                key={link.id}
                ref={(el) => {
                  itemRefs.current[link.id] = el;
                }}
              >
                <MotionLink
                  href={link.href}
                  onClick={link.href === "/" ? toTopIfHome : undefined}
                  aria-current={isActive ? "page" : undefined}
                  // Colour is owned by framer (initial/animate), NOT a class. The
                  // hover animates `color`; when it ends framer writes the colour
                  // it started from back as an INLINE style. With the colour in
                  // a class, that stale inline muted value beat the class as soon
                  // as the link you just clicked became active (active item
                  // stayed grey). Animating to the state colour fixes it.
                  initial={false}
                  animate={{ color: isActive ? "#ECECEA" : "#A6B0A8" }}
                  whileHover={{ backgroundColor: "rgba(255,255,255,0.12)", color: "#ECECEA" }}
                  transition={{ duration: 0.2, ease: EASE_SNAPPY }}
                  className="relative block rounded-[10px] px-2 py-2 text-[13px] font-medium sm:px-5 sm:text-[15px]"
                >
                  {link.label}
                </MotionLink>
              </li>
            );
          })}
        </ul>

        <MotionLink
          href="/contact"
          className="depth-cta whitespace-nowrap rounded-[10px] bg-[#DB5461] px-2.5 py-2 text-[13px] font-semibold text-[#10120F] sm:ml-1.5 sm:px-5 sm:text-[15px]"
          whileHover={{ y: -2, filter: "brightness(1.08)" }}
          whileTap={{ scale: 0.97 }}
        >
          {/* Full label everywhere it fits; the shorter one only on the
              narrowest phones (≤359px) so the pill never clips. */}
          <span className="hidden max-[359px]:inline">Talk</span>
          <span className="max-[359px]:hidden">Let&apos;s talk</span>
        </MotionLink>
      </div>
    </motion.nav>
  );
};
