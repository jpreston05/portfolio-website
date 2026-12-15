import { Cal_Sans, Hanken_Grotesk } from "next/font/google";

/* The two site faces, shared by the root layout and global-error (which
   replaces the layout and so has to load them itself). */

// Body face for everything that isn't display type.
const hanken = Hanken_Grotesk({
  subsets: ["latin"],
  variable: "--font-body",
});

// Display face for names, titles and big numbers (one weight; see .font-display).
const calSans = Cal_Sans({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-cal",
});

export const fontVars = `${hanken.variable} ${calSans.variable}`;
