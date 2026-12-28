"use client";

import { useEffect, useRef } from "react";
import { animate, motion } from "framer-motion";
import { useIntro } from "@/components/SiteChrome";
import {
  LG_QUERY,
  COLLAPSE_VH,
  HERO_GLIDE_EVENT,
  useHeroMotion,
  type HeroGlideTarget,
} from "@/components/useHeroMotion";
import { AboutMe } from "@/components/AboutMe";
import { ExperienceCard } from "@/components/ExperienceCard";
import { FeaturedProjects } from "@/components/FeaturedProjects";
import { StatTiles } from "@/components/StatTiles";
import { TechStack } from "@/components/TechStack";
import { WhatsNew } from "@/components/WhatsNew";
import { c } from "@/components/palette";

/* Home — the right column of the shared frame (SiteChrome owns the grid, the
   hero rail, the footer and the intro-gated reveal). */

export default function Home() {
  // Shared collapse motion. contentX is the card's overflow beyond its docked
  // width, so the content tracks the card's right edge with a constant gap
  // (never behind it). Vertical hold is done with native sticky (see JSX).
  const { enabled, contentX, contentOpacity } = useHeroMotion();

  const { heroHeld, releaseHero } = useIntro();
  const scrolledOnce = useRef(false);

  // Glide: the collapse can't stop part way. Any scroll that starts in the
  // hero (wheel, trackpad, touch, keys) plays one timed glide to the docked
  // state, and scrolling up from the top of the content glides back to the
  // big hero. It drives the window scroll itself, so everything
  // scroll-derived (dock, the sticky content) follows as usual. Scrolling the
  // other way mid-glide reverses it. One glide per gesture: same-way input
  // during a glide, and the decaying trackpad momentum after it, is
  // swallowed; anything else is new input and goes straight through.
  // Anything that still leaves it part way (dragging the scrollbar) settles
  // to the nearer end.
  useEffect(() => {
    if (!enabled || heroHeld) return;
    const QUIET_MS = 180; // a gap this long between wheel events ends a gesture
    // Ease-OUT, not the page-change glide's ease-in-out: a glide answering a
    // scroll must move on the first frame (the slow start read as lag).
    const GLIDE_S = 0.65;
    const GLIDE_EASE: [number, number, number, number] = [0.25, 1, 0.5, 1];
    let glideDir = 0; // +1 docking, -1 opening, while gliding
    let gliding: ReturnType<typeof animate> | null = null;
    let locked = false; // swallowing input until the gesture ends
    let quietTimer = 0;
    let settleTimer = 0;
    let touchY: number | null = null;
    let lastWheel = 0;
    let lastAbs = 0; // |deltaY| of the previous wheel event

    const intro = () => window.innerHeight * COLLAPSE_VH;
    const instant = (top: number) => window.scrollTo({ top, behavior: "instant" });

    const lockUntilQuiet = () => {
      locked = true;
      window.clearTimeout(quietTimer);
      quietTimer = window.setTimeout(() => {
        if (!gliding) locked = false;
      }, QUIET_MS);
    };

    const glideTo = (to: number) => {
      const from = window.scrollY;
      gliding?.stop();
      locked = true;
      glideDir = Math.sign(to - from);
      // Shorter from part way: the same speed as a full glide, floored.
      const share = Math.abs(to - from) / intro();
      gliding = animate(from, to, {
        duration: GLIDE_S * Math.max(0.5, Math.min(1, share)),
        ease: GLIDE_EASE,
        onUpdate: instant,
        onComplete: () => {
          gliding = null;
          lockUntilQuiet();
        },
      });
    };

    // Decide what a scroll intent of direction `dir` (+1 down, -1 up) does.
    // Returns true when it was taken over (caller prevents the default).
    // `fresh`: the first event of a gesture. Only a fresh gesture reopens the
    // hero from the content top, so a scroll up through the content stops
    // there instead of carrying on (with its momentum) into the hero.
    const intent = (dir: number, delta: number, fresh = true) => {
      const y = window.scrollY;
      const top = intro();
      if (dir > 0 && y < top - 1) {
        glideTo(top);
        return true;
      }
      if (dir < 0 && y > 0 && y <= top + 1) {
        if (fresh) glideTo(0);
        else lockUntilQuiet();
        return true;
      }
      // Scrolling up through the content: stop at its top first.
      if (dir < 0 && y > top + 1 && y - Math.abs(delta) <= top + 1) {
        instant(top);
        lockUntilQuiet();
        return true;
      }
      return false;
    };

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.deltaY === 0) return; // pinch-zoom / horizontal
      const now = performance.now();
      const abs = Math.abs(e.deltaY);
      // Momentum (trackpad inertia) arrives in a quick stream of DECAYING
      // deltas. A new swipe or a wheel notch is as big as or bigger than the
      // last event, or comes after a pause: that's the user scrolling again.
      // (A quiet-timer alone froze the page for the whole momentum tail, and
      // a wheel spun without pausing never counted as new input.)
      const momentum = now - lastWheel < QUIET_MS && (abs < lastAbs || abs <= 4);
      lastWheel = now;
      lastAbs = abs;
      const dir = Math.sign(e.deltaY);
      if (gliding) {
        e.preventDefault();
        // Turning round mid-glide reverses it straight away (momentum only
        // ever runs the same way, so the opposite way is a new intent).
        if (dir === -glideDir) glideTo(dir > 0 ? intro() : 0);
        return;
      }
      if (locked) {
        if (momentum) {
          e.preventDefault();
          lockUntilQuiet(); // still the same gesture: keep holding
          return;
        }
        locked = false; // new input: hand control straight back
      }
      if (intent(dir, e.deltaY, !momentum)) e.preventDefault();
    };

    const onTouchStart = (e: TouchEvent) => {
      touchY = e.touches[0]?.clientY ?? null;
    };
    const onTouchMove = (e: TouchEvent) => {
      const dy = touchY === null ? 0 : touchY - (e.touches[0]?.clientY ?? touchY);
      if (gliding || locked) {
        e.preventDefault();
        if (gliding && Math.abs(dy) > 8 && Math.sign(dy) === -glideDir) {
          glideTo(dy > 0 ? intro() : 0);
          touchY = e.touches[0]?.clientY ?? null;
        }
        return;
      }
      if (touchY === null) return;
      if (Math.abs(dy) < 8) return;
      if (intent(Math.sign(dy), dy)) e.preventDefault();
    };
    const onTouchEnd = () => {
      touchY = null;
      if (!gliding) locked = false;
    };

    const KEYS: Record<string, number> = {
      ArrowDown: 1, PageDown: 1, " ": 1, ArrowUp: -1, PageUp: -1,
    };
    const onKey = (e: KeyboardEvent) => {
      const dir = KEYS[e.key];
      if (!dir || e.altKey || e.ctrlKey || e.metaKey) return;
      const t = e.target as HTMLElement | null;
      if (t?.closest("input, textarea, select, [contenteditable]")) return;
      if (e.key === " " && t?.closest("button, a")) return;
      if (gliding) {
        e.preventDefault();
        if (dir === -glideDir) glideTo(dir > 0 ? intro() : 0);
        return;
      }
      if (intent(e.key === " " && e.shiftKey ? -1 : dir, window.innerHeight * 0.4)) e.preventDefault();
    };

    // Settle: idle part way through the collapse (scrollbar drag, find-in-page)
    // glides to the nearer end.
    const onScroll = () => {
      if (gliding) return;
      window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(() => {
        const y = window.scrollY;
        const top = intro();
        if (!gliding && y > 1 && y < top - 1) glideTo(y > top / 2 ? top : 0);
      }, 160);
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onTouchEnd);
    window.addEventListener("keydown", onKey);
    // The scroll cue and the nav's Home / JP. ask for the same glide.
    const onRequest = (e: Event) => {
      e.preventDefault(); // tells requestHeroGlide it was handled
      const to = (e as CustomEvent<HeroGlideTarget>).detail;
      glideTo(to === "dock" ? intro() : 0);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener(HERO_GLIDE_EVENT, onRequest);
    return () => {
      gliding?.stop();
      window.clearTimeout(quietTimer);
      window.clearTimeout(settleTimer);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener(HERO_GLIDE_EVENT, onRequest);
    };
  }, [enabled, heroHeld]);

  useEffect(() => {
    // Own scroll restoration so a refresh always starts at the top.
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    const hasHash = !!window.location.hash; // /#about etc. land on their target

    if (heroHeld) {
      // Arrived from another tab: land just past the collapse so the rail is
      // already docked and the cards are in place, like every other tab. The
      // big hero is still above (scroll up, or press Home / JP. in the nav).
      // SiteChrome holds the card docked until we release it, two frames on,
      // once the scroll position has reached the motion values.
      scrolledOnce.current = true;
      // Only where the collapse exists (lg+ with motion allowed, the same test
      // as useHeroMotion). Phones / reduced motion have a static card and no
      // collapse to skip, so they start at the top. Explicitly: Next scrolls
      // the new page's content into view on navigation, and below lg that
      // content sits under the hero card, so it landed past the hero.
      const collapses =
        window.matchMedia(LG_QUERY).matches &&
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!hasHash) {
        window.scrollTo({
          top: collapses ? window.innerHeight * COLLAPSE_VH : 0,
          behavior: "instant",
        });
      }
      let inner = 0;
      const outer = requestAnimationFrame(() => {
        inner = requestAnimationFrame(releaseHero);
      });
      return () => {
        cancelAnimationFrame(outer);
        cancelAnimationFrame(inner);
      };
    }

    // First load / refresh on home: start at the top with the big hero.
    if (!scrolledOnce.current && !hasHash) window.scrollTo(0, 0);
    scrolledOnce.current = true;
  }, [heroHeld, releaseHero]);

  /* During the collapse the content is held in place by a native sticky pin
     (no transform jitter) while it slides in from the right (x) + fades; the
     trailing spacer gives the sticky its scroll range, after which the content
     scrolls normally. */
  /* `lg:motion-safe:opacity-0` matches the server HTML to what the collapse
     shows at the top (content hidden): without it a refresh painted the bare
     "Home." title (the cards fade in on their own) until hydration hid it.
     The inline contentOpacity overrides it once the morph is running. */
  return (
    <div className="flex flex-col">
      <motion.div
        className="flex flex-col gap-6 lg:sticky lg:top-[40px] lg:gap-8 lg:motion-safe:opacity-0"
        style={enabled ? { opacity: contentOpacity, x: contentX } : undefined}
      >
        {/* Styled like the subpage titles, but a <p>: on this page the h1 is
            the name on the hero card. */}
        <p
          className="font-display -mb-1 text-3xl font-bold tracking-tight sm:text-4xl"
          style={{ color: c.text }}
        >
          Home<span style={{ color: c.accent }}>.</span>
        </p>
        <WhatsNew />
        <ExperienceCard />
        <StatTiles />
        <FeaturedProjects />
        {/* Two short cards share a row at xl rather than each stretching
            full-width around a few lines of text. */}
        <div className="grid gap-6 lg:gap-8 xl:grid-cols-2">
          <AboutMe />
          <TechStack />
        </div>
      </motion.div>
      {/* Exactly the collapse range: the glide lands exactly docked, so no
          dwell (one made the next scroll do nothing visible). Only rendered
          where the collapse runs (enabled = lg + motion). */}
      {enabled && <div aria-hidden style={{ height: `${COLLAPSE_VH * 100}vh` }} />}
    </div>
  );
}
