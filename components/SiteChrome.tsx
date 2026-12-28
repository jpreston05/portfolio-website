"use client";

import {
  createContext,
  useCallback,
  useContext,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Footer } from "@/components/Footer";
import { Hero } from "@/components/Herov2";
import { Navbar } from "@/components/Navbar";
import { Preloader } from "@/components/Preloader";
import { railWidth, useHeroMotion, useViewport } from "@/components/useHeroMotion";

/* Persistent site chrome. The Navbar renders ONCE here (inside layout.tsx) and
   survives route changes — so the active-pill layoutId FLIPs smoothly between
   items instead of re-measuring from a freshly-mounted nav (which made it fly
   in from outside), and the nav's entrance plays once per load, not per route.
   Also owns the intro-once-per-session state AND renders the Preloader here —
   so the branded intro plays on the FIRST load of ANY page (a direct visit to
   /projects or /timeline), not only the home page. The home content reveal is
   gated on `revealed`; subpages fade in on their own beneath the backdrop. */

type IntroState = {
  introSeen: boolean; // this session already completed the intro
  revealed: boolean; // home content may show
  onReveal: () => void; // Preloader: backdrop starts fading
  onDone: () => void; // Preloader: "JP." landed on the nav brand
  heroHeld: boolean; // arrived on home from another route: rail held docked
  releaseHero: () => void; // home page: scroll is in place, follow it again
};

const Ctx = createContext<IntroState | null>(null);

export const useIntro = (): IntroState => {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useIntro must be used within <SiteChrome>");
  return ctx;
};

// Never re-notifies — sessionStorage only matters at mount (and at onDone,
// which triggers its own re-render via setState).
const emptySubscribe = () => () => {};


export const SiteChrome = ({ children }: { children: ReactNode }) => {
  // The rail track follows the docked card's width, which narrows on short
  // viewports along with its type (see dockedScales).
  const viewport = useViewport();
  const railW = railWidth(viewport.vh, viewport.enabled);
  const [revealContent, setRevealContent] = useState(false);
  const [navBrandShown, setNavBrandShown] = useState(false);
  const [intro, setIntro] = useState(true);


  // Read via useSyncExternalStore so the server render (false) and the client
  // value can differ without a hydration error.
  const introSeen = useSyncExternalStore(
    emptySubscribe,
    () => sessionStorage.getItem("introSeen") === "1",
    () => false
  );

  // The brand slot is hidden while the intro is pending on ANY page — the
  // Preloader glides "JP." onto this slot, so it must be empty until the glide
  // lands (else two "JP." would show). Once the intro is done (or was already
  // seen this session), the brand is visible everywhere.
  const brandVisible = navBrandShown || introSeen;

  const revealed = revealContent || introSeen;
  const isHome = usePathname() === "/";

  // Coming back to home from another tab must not snap the docked rail open
  // into the big hero. While on any other route we arm a hold; the home page
  // then lands pre-scrolled past the collapse and releases it (app/page.tsx).
  // Until released the card ignores scroll and stays docked, so there is no
  // frame where it shows big. A first load / refresh on "/" is never held, so
  // it opens on the big hero as before. (State adjusted during render: the
  // hold must already be set in the render where isHome flips to true.)
  const [heroHeld, setHeroHeld] = useState(false);
  if (!isHome && !heroHeld) setHeroHeld(true);
  const releaseHero = useCallback(() => setHeroHeld(false), []);

  // Leaving home mid-hero, the card glides into the dock (useHeroMotion). The
  // next page rides in beside it exactly like home's content does on scroll:
  // tracking the card's right edge at a constant gap and fading in. This
  // instance runs the same glide as the Hero's (same commit, same curve), so
  // the two stay in step. On home, page.tsx applies these to its own content.
  const { enabled: morphs, contentX, contentOpacity } = useHeroMotion(isHome && !heroHeld);

  const onReveal = () => setRevealContent(true);
  const onDone = () => {
    // Flag AFTER the intro completes — flagging at mount would flip
    // introSeen on the first mid-intro re-render and cut it short.
    sessionStorage.setItem("introSeen", "1");
    setNavBrandShown(true);
  };

  return (
    <Ctx.Provider
      value={{
        introSeen,
        revealed,
        onReveal,
        onDone,
        heroHeld,
        releaseHero,
      }}
    >
      <Navbar brandVisible={brandVisible} forceDock={!isHome || heroHeld} railW={railW} />

      {/* The shared page frame: left rail (the hero card) + right column (the
          route's content) + footer. Mounted once, so the rail persists across
          routes exactly like the nav. Opacity is gated on the intro reveal.
          Vertical rhythm: below lg the nav floats over the content, which
          starts 104px down. On lg the nav docks above the rail (Navbar), so
          the right column starts near the top (40px, level with the docked
          nav, which ends 24px above the rail); the rail stays at 112px. The
          lg frame is in px, not rem: the hero and nav geometry is computed in
          px, so rem spacing drifted from it with enlarged browser text. */}
      <motion.div
        data-page-reveal
        className="relative z-10 flex min-h-screen w-full flex-col overflow-x-clip"
        initial={{ opacity: 0 }}
        animate={{ opacity: revealed ? 1 : 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      >
        <main
          className="mx-auto grid w-full max-w-[1400px] flex-1 gap-6 px-4 pb-6 pt-26 sm:px-6 lg:pt-[40px] lg:grid-cols-[var(--rail-w)_1fr] lg:gap-8 lg:px-[32px]"
          style={{ "--rail-w": `${railW}px` } as CSSProperties}
        >
          {/* LEFT RAIL — collapsing hero on home, pinned docked card elsewhere.
              Below lg it only shows on home (subpages go straight to content). */}
          {/* On lg the rail is FIXED, not sticky. It never unpins (the footer
              lives in the right column), so the two look identical, but
              Safari stuttered the sticky card on every scroll, on every page.
              The grid cell stays as the track's placeholder; the fixed child
              has no `left`, so it sits at its static position in that cell,
              and takes the track width from --rail-w. While the morph runs
              it is also size + layout contained, so the card's per-frame
              changes never re-lay-out the page. */}
          <div className={isHome ? "" : "hidden lg:block"}>
            <div
              className="relative z-10 lg:fixed lg:top-[112px] lg:flex lg:h-[calc(100vh-136px)] lg:w-[var(--rail-w)] lg:items-center"
              style={viewport.enabled ? { contain: "size layout" } : undefined}
            >
              <Hero revealed={revealed} home={isHome} held={heroHeld} />
            </div>
          </div>
          {/* The footer lives INSIDE the right column, so the rail stays pinned
              all the way to the end of the page (a full-width footer below the
              grid made the rail scroll away and the whole screen move). mt-auto
              in Footer parks it at the column floor on short pages. main's
              pb-6 matches the rail's 24px bottom gap, so nothing shifts at the
              very end of the scroll. */}
          <motion.div
            className="flex min-w-0 flex-col"
            style={morphs && !isHome ? { x: contentX, opacity: contentOpacity } : undefined}
          >
            {children}
            <Footer />
          </motion.div>
        </main>
      </motion.div>

      {/* Branded intro — plays on the first load of any page, then hands the
          "JP." off to the nav brand. Rendered here (not per-page) so a direct
          visit to /projects or /timeline gets it too. */}
      <AnimatePresence>
        {intro && !introSeen && (
          <Preloader
            onReveal={onReveal}
            onDone={() => {
              onDone();
              setIntro(false);
            }}
          />
        )}
      </AnimatePresence>
    </Ctx.Provider>
  );
};
