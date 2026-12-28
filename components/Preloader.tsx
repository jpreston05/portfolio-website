"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { c } from "@/components/palette";

/* Intro loading screen. Plays on every load:
   1. "Jack" / "Preston." fades in, centred, on two lines (like the hero).
      The fade is CSS (.intro-name), so it starts at first paint instead of
      waiting for the JS: slow phones stared at an empty screen for seconds.
   2. The trailing letters "ack" / "reston" collapse leftward and the two lines
      merge — the name retracts into "JP." (framer `layout` does the reflow),
      staying centred on screen.
   3. "JP." FLIP-glides + shrinks from the centre onto the navbar brand slot
      ([data-brand]) while the backdrop fades and the site reveals beneath.
   4. Hands off to the real navbar brand (onDone); the parent then unmounts us.
   Reduced motion: the full name, briefly, then a fade; no choreography. (It
   must render the same first markup as the server, which can't know the
   setting: starting on "JP." instead broke hydration.) */

type Phase = "name" | "combine" | "loading" | "glide" | "done";
type Flip = { x: number; y: number; scale: number; dotX: number };

// Phases only ever move forward — guards the skip interaction and any timer
// that fires after the user has already jumped ahead.
const ORDER: Phase[] = ["name", "combine", "loading", "glide", "done"];

const NAME_HOLD = 700; // ms: fade-in + hold on the full name, from first paint
const COMBINE_MS = 700; // collapse → JP
const HOLD_JP = 150; // pause on "JP." before gliding
const GLIDE_MS = 800;
const LOAD_CAP = 8000; // safety: never wait longer than this for the page to load

const FONT = "clamp(2.75rem, 11vw, 8rem)";
const ACCENT = c.accent;
const INK = c.text;
const collapseT = { duration: 0.5, ease: [0.6, 0, 0.2, 1] as const };
const layoutT = { layout: { duration: 0.6, ease: [0.6, 0, 0.2, 1] as const } };

export const Preloader = ({
  onReveal,
  onDone,
}: {
  onReveal: () => void;
  onDone: () => void;
}) => {
  const reduce = useReducedMotion();
  const [phase, setPhase] = useState<Phase>("name");
  const advance = (to: Phase) =>
    setPhase((p) => (ORDER.indexOf(to) > ORDER.indexOf(p) ? to : p));
  const [flip, setFlip] = useState<Flip | null>(null);
  const readyRef = useRef(false);
  const phaseRef = useRef<Phase>("name");
  const brandRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  // Lock scroll while the intro plays.
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  // Track whether the page has finished loading (all resources). If we're already
  // waiting on "JP." when it lands, proceed to the glide.
  useEffect(() => {
    const mark = () => {
      readyRef.current = true;
      if (phaseRef.current === "loading") setPhase("glide");
    };
    if (document.readyState === "complete") return mark();
    window.addEventListener("load", mark);
    return () => window.removeEventListener("load", mark);
  }, []);

  useEffect(() => {
    if (reduce) {
      onReveal();
      const t = setTimeout(onDone, 450);
      return () => clearTimeout(t);
    }
    // The name has been up since first paint; only wait out what's left.
    const fade = brandRef.current?.getAnimations?.()[0];
    const shownFor =
      typeof fade?.startTime === "number" ? performance.now() - fade.startTime : 0;
    const hold = Math.max(0, NAME_HOLD - shownFor);
    const timers = [
      setTimeout(() => advance("combine"), hold),
      // After "JP." forms: glide if the page is ready, else wait (bouncing dot).
      setTimeout(
        () => advance(readyRef.current ? "glide" : "loading"),
        hold + COMBINE_MS + HOLD_JP
      ),
    ];
    return () => timers.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduce]);

  // The intro is a signature, not a toll gate: any click or key skips straight
  // to the glide (reduced-motion users never see the choreography anyway).
  useEffect(() => {
    if (reduce) return;
    const skip = () => advance("glide");
    window.addEventListener("pointerdown", skip);
    window.addEventListener("keydown", skip);
    return () => {
      window.removeEventListener("pointerdown", skip);
      window.removeEventListener("keydown", skip);
    };
  }, [reduce]);

  // While the page is still loading, hold on "JP." (dot bounces). The load
  // handler above advances us when ready; this is just the safety cap.
  useEffect(() => {
    if (phase !== "loading") return;
    const cap = setTimeout(() => advance("glide"), LOAD_CAP);
    return () => clearTimeout(cap);
  }, [phase]);

  // FLIP from the centred "JP." onto the nav brand slot.
  useEffect(() => {
    if (phase !== "glide") return;
    // Neither end can be measured naively, because a skip can land mid-motion:
    // - Size: the name may still be "Jack Preston.", far wider than the "JP." it
    //   is collapsing to, so scale by font size, not by width.
    // - Position: the nav may still be sliding in, so take its own offset off
    //   the brand's position to get where it comes to rest.
    // The nav's text also kerns the full stop in under the P; ours is a separate
    // box, so it doesn't. Slide it in by the difference while gliding.
    const src = brandRef.current;
    const brand = document.querySelector<HTMLElement>("[data-brand]");
    if (src?.firstElementChild && brand) {
      const from = src.getBoundingClientRect();
      const to = brand.getBoundingClientRect();
      const nav = brand.closest("nav");
      const navY = nav ? new DOMMatrixReadOnly(getComputedStyle(nav).transform).m42 : 0;
      const fontPx = (el: Element) => parseFloat(getComputedStyle(el).fontSize);
      const scale = fontPx(brand) / fontPx(src.firstElementChild);
      const ownW = Array.from(src.querySelectorAll<HTMLElement>("[data-glyph]")).reduce(
        (w, el) => w + el.offsetWidth,
        0
      );
      const kern = ownW * scale - to.width; // in nav px
      setFlip({
        x: to.left + to.width / 2 + kern / 2 - (from.left + from.width / 2),
        y: to.top - navY + to.height / 2 - (from.top + from.height / 2),
        scale,
        dotX: -kern / scale,
      });
    }
    onReveal();
    const t = setTimeout(() => {
      onDone();
      setPhase("done");
    }, GLIDE_MS);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const combined = phase !== "name";
  const backdropGone = phase === "glide" || phase === "done";
  const bouncing = phase === "loading"; // slow page load → bounce the full stop

  return (
    <motion.div
      data-preloader
      className="pointer-events-none fixed inset-0 z-[2000]"
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
    >
      {/* Carbon backdrop — fades as the JP glides, revealing the site. Catches
          pointer events while visible so a skip-click can't also fall through
          to the invisible page (nav links) beneath it. */}
      <motion.div
        className={`absolute inset-0 ${backdropGone ? "pointer-events-none" : "pointer-events-auto"}`}
        style={{ background: c.bg }}
        animate={{ opacity: backdropGone ? 0 : 1 }}
        transition={{ duration: 0.6, ease: "easeInOut" }}
      />

      {/* Centred brand: fades in stacked → merges to "JP." → glides to the nav. */}
      <div className="absolute inset-0 grid place-items-center">
        <motion.div
          ref={brandRef}
          className="intro-name"
          style={{ transformOrigin: "center" }}
          initial={false}
          animate={
            flip ? { x: flip.x, y: flip.y, scale: flip.scale } : { x: 0, y: 0, scale: 1 }
          }
          transition={{ duration: GLIDE_MS / 1000, ease: [0.6, 0, 0.2, 1] }}
        >
          <motion.div
            layout
            transition={layoutT}
            className={`font-display font-bold leading-[0.9] tracking-tight ${
              combined ? "flex items-baseline" : "flex flex-col items-start"
            }`}
            style={{ fontSize: FONT, color: INK }}
          >
            {/* J line */}
            <motion.div layout transition={layoutT} className="flex">
              <span data-glyph>J</span>
              <AnimatePresence>
                {!combined && (
                  <motion.span
                    key="ack"
                    className="inline-block overflow-hidden"
                    style={{ whiteSpace: "nowrap" }}
                    initial={false}
                    exit={{ width: 0, opacity: 0 }}
                    transition={collapseT}
                  >
                    ack
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.div>
            {/* P line */}
            <motion.div layout transition={layoutT} className="flex">
              <span data-glyph>P</span>
              <AnimatePresence>
                {!combined && (
                  <motion.span
                    key="reston"
                    className="inline-block overflow-hidden"
                    style={{ whiteSpace: "nowrap" }}
                    initial={false}
                    exit={{ width: 0, opacity: 0 }}
                    transition={collapseT}
                  >
                    reston
                  </motion.span>
                )}
              </AnimatePresence>
              <motion.span
                data-glyph
                style={{ color: ACCENT, display: "inline-block" }}
                animate={bouncing ? { y: ["0%", "-45%", "0%"] } : { y: "0%", x: flip?.dotX ?? 0 }}
                transition={
                  bouncing
                    ? { duration: 0.55, repeat: Infinity, ease: "easeInOut" }
                    : { duration: 0.2, x: { duration: GLIDE_MS / 1000, ease: [0.6, 0, 0.2, 1] } }
                }
              >
                .
              </motion.span>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </motion.div>
  );
};
