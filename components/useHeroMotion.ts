"use client";

import { useEffect, useState } from "react";
import {
  animate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";

/* Single source of truth for the hero-collapse motion. Both the hero card
   (Herov2) and the right column (page.tsx) call this so the card's width and
   the content's x-offset are derived from the EXACT same formula — that's what
   keeps the gap between them constant and the content out from behind the card. */

// The desktop breakpoint for JS: Tailwind's `lg`, in rem like the CSS one. A px
// query disagreed with the CSS as soon as a visitor enlarged their browser's
// text (the page laid out as mobile, the hero still ran the desktop morph).
export const LG_QUERY = "(min-width: 64rem)";

// Tunables.
export const RAIL_W = 400; // docked card width at full scale (tall viewports)
// Collapse spans this fraction of one viewport of scroll. Must match the right
// column's trailing sticky-spacer height in page.tsx so the slide-in finishes
// exactly when the sticky pin releases.
export const COLLAPSE_VH = 0.5;

/* Ask home's glide (app/page.tsx) to play the collapse ("dock") or open the
   big hero ("top"): the scroll cue and the nav's Home / JP. use it, so every
   way of moving through the hero has the same motion. Returns false when no
   glide is listening (phones, reduced motion, held, off home): the caller
   then scrolls natively. */
export const HERO_GLIDE_EVENT = "heroglide";
export type HeroGlideTarget = "dock" | "top";
export const requestHeroGlide = (to: HeroGlideTarget): boolean =>
  !window.dispatchEvent(
    new CustomEvent<HeroGlideTarget>(HERO_GLIDE_EVENT, { detail: to, cancelable: true })
  );
export const PORTRAIT_BIG = 560; // portrait width (px) at the big hero state
export const PORTRAIT_SMALL = 250; // portrait width (px) when docked
// Big card geometry. Height is a fraction of the docked rail height, floored at
// what its own stack needs: BIG_MIN_HC = Herov2's BIG_STACK_EM (407, headline
// at the docked name size + CTA row at font 20) + BTN_GAP_BIG (36) + 2 ·
// BIG_MARGIN (40). A fixed ratio alone clipped the CTA row on short laptops.
// Width fills the container but never exceeds BIG_MAX_ASPECT × the card's
// height, so a short window gets a proportionally narrower, centred card
// instead of a wide strip (tall screens are unaffected).
export const BIG_CARD_RATIO = 0.68;
export const BIG_MIN_HC = 483;
export const BIG_MAX_ASPECT = 2.2;
export const HERO_PAD = 28; // card inset
const NAVBAR = 136; // the rail's lg top (112px) + 24px bottom gap (px in SiteChrome too)

// Docked stack (heights in px at scale 1): portrait block (6/7 frame), the
// headline estimate (retune if the headline copy changes) and two thin button
// rows, plus the fixed gaps (portrait→headline 12, headline→buttons 16, 8 slack).
export const HEADLINE_DOCKED = 281; // whole docked headline at font 16
const DOCKED_PORTRAIT = PORTRAIT_SMALL * 1.25;
const DOCKED_TEXT = HEADLINE_DOCKED + 90;
const DOCKED_GAPS = 12 + 16 + 8;
const DOCKED_COL = RAIL_W - 2 * HERO_PAD; // text column at scale 1 (344)
// Short viewports: everything scales down together until the type reaches
// TYPE_MIN (below that it gets hard to read); past it only the portrait keeps
// shrinking, to PORTRAIT_MIN. The rail's WIDTH follows the type scale, so the
// card stays in proportion instead of a wide slab around shrunken text.
const TYPE_MIN = 0.78;
const PORTRAIT_MIN = 0.4;

const clamp = (lo: number, v: number, hi: number) => Math.min(hi, Math.max(lo, v));

/* Docked-card scales for a given rail content height. `slack` is the height
   left over at full scale (tall viewports), which the buttons grow into. */
export function dockedScales(dockedHc: number) {
  const avail = dockedHc - DOCKED_GAPS;
  const type = clamp(TYPE_MIN, avail / (DOCKED_TEXT + DOCKED_PORTRAIT), 1);
  const portrait = clamp(PORTRAIT_MIN, (avail - type * DOCKED_TEXT) / DOCKED_PORTRAIT, 1);
  const slack = Math.max(0, avail - type * DOCKED_TEXT - portrait * DOCKED_PORTRAIT);
  const railW = Math.round(DOCKED_COL * type + 2 * HERO_PAD);
  return { type, portrait, slack, railW };
}

/* Viewport size + whether the morph runs (lg+ with motion allowed). Shared by
   useHeroMotion and SiteChrome (which sizes the grid's rail track). */
export function useViewport() {
  const reduce = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [vh, setVh] = useState(0);
  const [iw, setIw] = useState(0);

  useEffect(() => {
    const mq = window.matchMedia(LG_QUERY);
    const update = () => {
      setEnabled(mq.matches && !reduce);
      setVh(window.innerHeight);
      setIw(window.innerWidth);
    };
    update();
    mq.addEventListener("change", update);
    window.addEventListener("resize", update);
    return () => {
      mq.removeEventListener("change", update);
      window.removeEventListener("resize", update);
    };
  }, [reduce]);

  return { enabled, vh, iw };
}

const dockedHcFor = (vh: number) => (vh || 800) - NAVBAR - 2 * HERO_PAD;

/* Docked rail width: scaled on short viewports while the morph runs; the
   static card (mobile / reduced motion) isn't scaled, so it keeps RAIL_W. */
export const railWidth = (vh: number, enabled: boolean) =>
  enabled ? dockedScales(dockedHcFor(vh)).railW : RAIL_W;

// Leaving home mid-collapse: the card glides into the dock. An ease-in-out,
// not the snappy UI curve: that one front-loads ~80% of the motion into the
// first ~150ms, which read as a snap, not the collapse you'd see scrolling.
export const DOCK_OUT_S = 0.9;
export const DOCK_OUT_EASE: [number, number, number, number] = [0.65, 0, 0.35, 1];

// Horizontal padding outside the max-w container (lg:px-[32px]) — used to size EXTRA.
const CONTAINER_PAD = 64;

// `collapsing` is true only on the home page. Everywhere else the rail is the
// same card pinned at dock = 1 (no scroll choreography), so subpages show
// exactly the docked state the home page ends on.
export function useHeroMotion(collapsing = true) {
  // Morph only on lg+ with motion allowed; else static (mobile / reduced-motion).
  const { enabled, vh, iw } = useViewport();

  // Window scroll is reliably 0 at the very top. dock: 0 = big, 1 = docked.
  // While collapsing it follows scroll. When collapsing stops (navigating away
  // from home) a card that is still big or mid-collapse GLIDES into the dock
  // rather than snapping; the other routes can't scroll it back open.
  const { scrollY } = useScroll();
  const intro = (vh || 800) * COLLAPSE_VH;
  const dock = useMotionValue(collapsing ? 0 : 1);
  useEffect(() => {
    if (!collapsing) {
      if (enabled && dock.get() < 1) {
        const glide = animate(dock, 1, { duration: DOCK_OUT_S, ease: DOCK_OUT_EASE });
        return () => glide.stop();
      }
      dock.set(1);
      return;
    }
    const target = (y: number) => Math.max(0, Math.min(1, y / intro));
    dock.set(target(scrollY.get()));
    // dock follows scroll exactly; on home the scroll itself is driven by the
    // glide (page.tsx), so the collapse never rests part way.
    return scrollY.on("change", (y) => dock.set(target(y)));
  }, [collapsing, enabled, intro, dock, scrollY]);

  // Card content-box heights (px): docked = the full rail, big = see above.
  const dockedHc = dockedHcFor(vh);
  const scales = dockedScales(dockedHc);
  const railW = scales.railW;
  const bigHc = Math.min(dockedHc, Math.max(dockedHc * BIG_CARD_RATIO, BIG_MIN_HC));

  // The big card is centred in the container (cardX) when the aspect cap makes
  // it narrower than the container. The right column's offset is the card's
  // right edge beyond its docked width (cardX + cardWidth - railW): both sides
  // are linear in dock, so contentLeft - cardRight stays exactly the grid gap.
  // Numeric (px) so the hero can do position math off cardWidth without
  // calc-string nesting.
  const fullW = Math.max(railW, Math.min(iw || 1280, 1400) - CONTAINER_PAD);
  const bigCardW = Math.max(
    railW,
    Math.min(fullW, (bigHc + 2 * HERO_PAD) * BIG_MAX_ASPECT)
  );
  const shift = (fullW - bigCardW) / 2;
  const cardWidth = useTransform(dock, [0, 1], [bigCardW, railW]);
  const cardX = useTransform(dock, [0, 1], [shift, 0]);
  const contentX = useTransform(dock, [0, 1], [shift + bigCardW - railW, 0]);

  // Fade in over the collapse. Off dock, not scroll: identical on home (dock
  // is scroll / intro, clamped) and it also tracks the glide when leaving
  // home, where SiteChrome slides the next page in with the same values.
  // (Vertical hold is native sticky in page.tsx, not a transform — transforms
  // lag native scroll and visibly jitter.)
  const contentOpacity = dock;

  return {
    enabled,
    dock,
    dockedHc,
    scales,
    bigHc,
    cardWidth,
    cardX,
    bigCardW,
    contentX,
    contentOpacity,
  };
}
