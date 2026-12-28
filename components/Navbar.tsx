"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { COLLAPSE_VH, LG_QUERY, requestHeroGlide } from "@/components/useHeroMotion";
import { EASE_SNAPPY } from "@/lib/motion";
import { c } from "@/components/palette";

/* Floating "dock" nav: monogram + divider + links with a sliding active
   highlight, and a single coral CTA. Every item is a route; the active pill
   follows the pathname.

   On lg it docks: a compact bar the width of the left rail, sitting above the
   hero card, so it never covers the right column and the content can start at
   the top of the page. Off home it is always docked. On home it starts as the
   centred pill over the big hero and slides into the dock once you scroll
   (alongside the hero's own collapse). Below lg it is always the centred pill. */

const LINKS = [
  { id: "home", label: "Home", href: "/" },
  { id: "projects", label: "Projects", href: "/projects" },
  { id: "timeline", label: "Timeline", href: "/timeline" },
];

const MotionLink = motion.create(Link);

// useLayoutEffect warns during SSR; this client component is still SSR'd.
const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

// On home the nav docks once you head down past this, and undocks once you
// head up past this far above the collapse point (see onScroll).
const DOCK_AT = 24;
// lg top edge: content starts here too, and the ~48px bar then ends 24px
// above the rail card (top-28), the same gap the rail keeps at the bottom.
const LG_TOP = 40;
// Below this rail width the docked bar drops the divider and shortens the CTA.
const TIGHT_RAIL = 370;

export const Navbar = ({
  brandVisible = true,
  forceDock = false,
  railW,
}: {
  brandVisible?: boolean;
  /** Dock regardless of scroll (any route but home, or home held docked). */
  forceDock?: boolean;
  /** The rail track width, which the docked bar matches. */
  railW: number;
}) => {
  const pathname = usePathname();
  const reduce = useReducedMotion();
  // "home" only on "/" exactly — on routes without a nav item (e.g. /contact)
  // no pill is active.
  const active =
    pathname === "/"
      ? "home"
      : LINKS.find((l) => l.href !== "/" && pathname.startsWith(l.href))?.id;

  // Already on home, "Home" / "JP." don't re-navigate. In the big hero (not
  // yet docked) they play the collapse, like the scroll-cue arrow; once
  // docked they scroll back to the very top (the big hero): arriving from
  // another tab lands docked, so that's the obvious way back up. The collapse
  // only exists on lg with motion; elsewhere it's always back to the top.
  // behavior "auto" follows the CSS (smooth, or instant under reduced motion).
  const toTopIfHome = (e: React.MouseEvent) => {
    if (pathname !== "/") return;
    e.preventDefault();
    const collapseAt = window.innerHeight * COLLAPSE_VH;
    const inHero = lg && !reduce && window.scrollY < collapseAt - 1;
    // The same glide as scrolling (falls back to a native scroll where there
    // is no glide: phones, reduced motion).
    if (requestHeroGlide(inHero ? "dock" : "top")) return;
    window.scrollTo(
      inHero ? { top: collapseAt, behavior: "smooth" } : { top: 0, behavior: "auto" }
    );
  };

  // Geometry for the lg dock: page width (no scrollbar) and scroll state.
  const [lg, setLg] = useState(false);
  const [cw, setCw] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  // Natural width of the centred pill, so the dock morph animates from it.
  const [natW, setNatW] = useState<number | null>(null);
  // The first placement snaps; only later changes animate (else a repeat
  // visit to a subpage would watch the nav slide from centre into the dock).
  const [settled, setSettled] = useState(false);
  const innerRef = useRef<HTMLDivElement>(null);

  useIsoLayoutEffect(() => {
    // Docked state follows the DIRECTION of travel through the collapse (the
    // glide never rests part way): heading down it docks just past the top,
    // heading up it undocks as soon as you leave the content top. A plain
    // "scrollY > 24" undocked only at the very end of the glide up, so the
    // nav trailed the hero opening.
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const openAt = window.innerHeight * COLLAPSE_VH - DOCK_AT;
      if (y > lastY) setScrolled((d) => d || y > DOCK_AT);
      else if (y < lastY) setScrolled((d) => d && y >= openAt);
      lastY = y;
    };
    setScrolled(window.scrollY > DOCK_AT);
    const onResize = () => {
      setLg(window.matchMedia(LG_QUERY).matches);
      // offsetWidth, not clientWidth: on a page too short to scroll, clientWidth
      // still counts the reserved scrollbar gutter (globals.css).
      setCw(document.documentElement.offsetWidth);
    };
    onResize();
    const raf = requestAnimationFrame(() => requestAnimationFrame(() => setSettled(true)));
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  const docked = lg && (forceDock || scrolled);
  const tight = docked && railW < TIGHT_RAIL;

  useIsoLayoutEffect(() => {
    if (docked || !innerRef.current) return;
    setNatW(innerRef.current.offsetWidth);
  }, [docked, cw]);

  // lg positions the nav by numbers (left + width) so it can morph between
  // the centred pill and the dock; below lg the CSS centring does it.
  const placed = lg && (docked || natW !== null);
  // main: mx-auto max-w-[1400px] lg:px-[32px], so the rail starts here.
  const railLeft = Math.max(0, (cw - 1400) / 2) + 32;
  const box = docked
    ? { top: LG_TOP, left: railLeft, width: railW }
    : { top: LG_TOP, left: (cw - (natW ?? 0)) / 2, width: natW ?? 0 };

  // The active-pill slides by measuring the active item's layout offset and
  // animating transform-x + width on a single persistent element. offsetLeft /
  // offsetWidth are layout metrics, unaffected by window scroll — so unlike a
  // shared-layout (layoutId) FLIP, the slide can't be corrupted by the scroll
  // reset that fires on route navigation.
  const itemRefs = useRef<Record<string, HTMLLIElement | null>>({});
  const [pill, setPill] = useState<{ x: number; width: number } | null>(null);

  const measure = useCallback(() => {
    const el = active ? itemRefs.current[active] : null;
    setPill(el ? { x: el.offsetLeft, width: el.offsetWidth } : null);
  }, [active]);

  // Position before paint on active change (and when docking resizes the
  // items); the pill snaps on first mount (initial={false}) and springs only
  // when its value changes while mounted.
  useIsoLayoutEffect(measure, [measure, docked, tight]);

  // Re-measure whenever the list resizes: viewport changes, and the dock
  // morph, where the links stretch with the bar's width.
  const listRef = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [measure]);

  const morph = settled && !reduce ? { duration: 0.5, ease: EASE_SNAPPY } : { duration: 0 };

  return (
    <motion.nav
      className={placed ? "fixed top-6 z-[1000]" : "fixed left-1/2 top-6 z-[1000] -translate-x-1/2"}
      initial={{ y: -24, opacity: 0 }}
      animate={placed ? { y: 0, opacity: 1, ...box } : { y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: EASE_SNAPPY, left: morph, width: morph, top: { duration: 0 } }}
    >
      {/* Solid surface dock — same material AND shape language as the section
          cards (rounded-2xl). One rhythm: every gap between items equals the
          dock's padding (4px on phones and docked, 8px from sm), so no two
          neighbours sit closer than the edge. Docked, the spacing is in px:
          the bar matches the rail's px width, and rem padding pushed the CTA
          out of it for visitors with enlarged browser text. */}
      <div
        ref={innerRef}
        className={
          docked
            ? "flex w-full items-center gap-[4px] rounded-[16px] bg-surface p-[6px] depth-dock"
            : `flex items-center gap-1 rounded-2xl bg-surface p-1.5 depth-dock sm:gap-2 sm:p-2${placed ? " w-max" : ""}`
        }
      >
        <MotionLink
          href="/"
          onClick={toTopIfHome}
          aria-label="JP. Jack Preston, home"
          whileHover={{ backgroundColor: "rgba(255,255,255,0.12)" }}
          transition={{ duration: 0.2, ease: EASE_SNAPPY }}
          className={
            docked
              ? "rounded-[10px] px-[10px] py-[8px] font-display text-[14px] leading-[20px] font-bold tracking-tight text-ink"
              : "rounded-[10px] px-2 py-2 font-display text-sm font-bold tracking-tight text-ink sm:px-4 sm:text-base"
          }
          style={{ opacity: brandVisible ? 1 : 0 }}
        >
          <span data-brand>
            JP<span style={{ color: c.accent }}>.</span>
          </span>
        </MotionLink>
        {!tight && <span className="hidden h-6 w-px bg-line sm:block" aria-hidden />}

        {/* Docked, the links share the free width equally (a segmented row)
            instead of bunching left with a dead gap before the CTA. */}
        <ul
          ref={listRef}
          className={docked ? "relative flex flex-1 items-center gap-[4px]" : "relative flex items-center gap-1 sm:gap-2"}
        >
          {/* Sliding active highlight — one persistent element. */}
          {pill && (
            <motion.span
              aria-hidden
              className="depth-chip absolute inset-y-0 left-0 rounded-[10px] bg-surface-2"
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
                className={docked ? "flex-1" : undefined}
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
                  animate={{ color: isActive ? c.text : c.muted }}
                  whileHover={{ backgroundColor: "rgba(255,255,255,0.12)", color: c.text }}
                  transition={{ duration: 0.2, ease: EASE_SNAPPY }}
                  className={
                    docked
                      ? "relative block rounded-[10px] px-[8px] py-[8px] text-center text-[13px] font-medium"
                      : "relative block rounded-[10px] px-2 py-2 text-[13px] font-medium sm:px-5 sm:text-[15px]"
                  }
                >
                  {link.label}
                </MotionLink>
              </li>
            );
          })}
        </ul>

        <MotionLink
          href="/contact"
          className={
            docked
              ? "depth-cta whitespace-nowrap rounded-[10px] bg-accent px-[12px] py-[8px] text-[13px] font-semibold text-hero-ink"
              : "depth-cta whitespace-nowrap rounded-[10px] bg-accent px-2.5 py-2 text-[13px] font-semibold text-hero-ink sm:ml-1.5 sm:px-5 sm:text-[15px]"
          }
          whileHover={{ y: -2, filter: "brightness(1.08)" }}
          whileTap={{ scale: 0.97 }}
        >
          {/* Full label everywhere it fits; the shorter one on the narrowest
              phones (≤359px) and in a tight dock (short viewports narrow the
              rail) so the bar never clips. */}
          {tight ? (
            "Talk"
          ) : (
            <>
              <span className="hidden max-[359px]:inline">Talk</span>
              <span className="max-[359px]:hidden">Let&apos;s talk</span>
            </>
          )}
        </MotionLink>
      </div>
    </motion.nav>
  );
};
