import { Hanken_Grotesk } from "next/font/google";
import localFont from "next/font/local";

/* The two site faces, shared by the root layout and global-error (which
   replaces the layout and so has to load them itself). */

// Body face for everything that isn't display type.
const hanken = Hanken_Grotesk({
  subsets: ["latin"],
  variable: "--font-body",
});

// Display face for names, titles and big numbers (one weight; see .font-display).
// Self-hosted (Google Fonts' latin subset, v2; SIL OFL): through next/font/google,
// Turbopack has no precomputed fallback metrics for Cal Sans and warned on every
// compile. A local file gets its metrics measured, so the fallback is adjusted.
const calSans = localFont({
  src: "../app/fonts/CalSans-latin.woff2",
  weight: "400",
  style: "normal",
  display: "swap",
  variable: "--font-cal",
});

export const fontVars = `${hanken.variable} ${calSans.variable}`;
