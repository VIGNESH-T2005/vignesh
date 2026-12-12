import { Archivo, Azeret_Mono } from "next/font/google";
import "./globals.css";
import { SITE } from "@/data/site";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

const azeret = Azeret_Mono({
  subsets: ["latin"],
  variable: "--font-azeret",
  display: "swap",
});

const title = `${SITE.name} — Full-stack developer`;
const description =
  "Vignesh T builds full-stack applications with React, ASP.NET Core, Node.js and PostgreSQL. Case studies of HRC TECH, Shop-Zone, RetailFlow and CareerLens, plus GitHub activity and engineering notes.";

export const metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: title, template: `%s — ${SITE.name}` },
  description,
  keywords: [
    "Vignesh T",
    "full-stack developer",
    "React",
    "ASP.NET Core",
    "Node.js",
    "PostgreSQL",
    "Java",
    "portfolio",
  ],
  authors: [{ name: SITE.name, url: SITE.url }],
  creator: SITE.name,
  openGraph: {
    type: "website",
    url: SITE.url,
    siteName: SITE.name,
    title,
    description,
    locale: "en_IN",
  },
  twitter: { card: "summary_large_image", title, description },
  robots: { index: true, follow: true },
};

export const viewport = {
  themeColor: "#101211",
  colorScheme: "dark",
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: SITE.name,
  jobTitle: SITE.role,
  url: SITE.url,
  email: `mailto:${SITE.email}`,
  address: {
    "@type": "PostalAddress",
    addressLocality: "Perambalur",
    addressRegion: "Tamil Nadu",
    addressCountry: "IN",
  },
  alumniOf: "Dhanalakshmi Srinivasan Engineering College",
  sameAs: [SITE.socials.github.href, SITE.socials.linkedin.href, SITE.socials.leetcode.href],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className={`${archivo.variable} ${azeret.variable} bg-shaft text-concrete antialiased`}>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:border focus:border-signal focus:bg-signal focus:px-4 focus:py-2 focus:text-shaft"
        >
          Skip to content
        </a>
        <SiteHeader />
        <main id="main">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
