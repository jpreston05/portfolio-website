import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import { Cal_Sans, Hanken_Grotesk } from "next/font/google";
import { Background } from "@/components/Background";
import { SiteChrome } from "@/components/SiteChrome";
import { GITHUB, LINKEDIN, NAME, SITE_URL } from "@/lib/site";
import "./globals.css";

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

const DESCRIPTION =
  "Jack Preston: aspiring software engineer studying Software Engineering, Finance and Management at the University of Auckland. Projects, experience and contact.";

// The OG/Twitter image is the static app/opengraph-image.png (baked once with
// Satori, like app/icon.png); Next wires og:image/twitter:image from the file
// convention, made absolute by metadataBase.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  // Name first: it is what people search for. Child routes fill the template.
  title: {
    default: `${NAME} | Software Engineering Portfolio`,
    template: `%s | ${NAME}`,
  },
  description: DESCRIPTION,
  authors: [{ name: NAME, url: SITE_URL }],
  alternates: { canonical: "/" },
  openGraph: {
    title: `${NAME} | Portfolio`,
    description:
      "Software Engineering, Finance and Management student at the University of Auckland.",
    siteName: NAME,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
  },
};

// Person structured data: tells search engines this site is about Jack Preston
// and ties it to the same person on GitHub and LinkedIn.
const PERSON_LD = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: NAME,
  url: SITE_URL,
  image: `${SITE_URL}/portrait.png`,
  jobTitle: "Software Engineering Student",
  alumniOf: { "@type": "CollegeOrUniversity", name: "University of Auckland" },
  sameAs: [GITHUB, LINKEDIN],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // suppressHydrationWarning: the pre-paint script below sets data-intro-seen
    // on <html> before React hydrates — an expected, deliberate mismatch.
    <html
      lang="en"
      className={`${hanken.variable} ${calSans.variable}`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <body className="font-sans">
        {/* Pre-paint intro gate: the SSR HTML contains the preloader (the server
            can't read sessionStorage), so a repeat visit would flash it until
            hydration. This blocking script hides it at first paint instead
            (see the [data-intro-seen] rules in globals.css). */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              'try{if(sessionStorage.getItem("introSeen"))document.documentElement.setAttribute("data-intro-seen","")}catch(e){}',
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(PERSON_LD) }}
        />
        <Background />
        <SiteChrome>{children}</SiteChrome>
        <Analytics />
      </body>
    </html>
  );
}
