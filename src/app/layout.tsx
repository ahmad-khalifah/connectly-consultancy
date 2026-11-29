import "@fontsource/poppins/500.css";
import "@fontsource/poppins/600.css";
import "@fontsource-variable/inter";
import "./globals.css";

import type { Metadata, Viewport } from "next";

import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { COMPANY } from "@/content/company";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Connectly | Market access and intelligence for Northern Nigeria",
    template: "%s | Connectly",
  },
  description: COMPANY.intro,
  applicationName: "Connectly",
  openGraph: {
    type: "website",
    siteName: "Connectly",
    locale: "en_NG",
    title: "Expand into Northern Nigeria with confidence",
    description: COMPANY.intro,
  },
  twitter: { card: "summary_large_image", title: "Expand into Northern Nigeria with confidence", description: COMPANY.intro },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
};

const ORG_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: COMPANY.legalName,
  alternateName: "Connectly",
  url: SITE_URL,
  logo: `${SITE_URL}/brand/connectly-logo-horizontal.svg`,
  description: COMPANY.positioning,
  address: {
    "@type": "PostalAddress",
    streetAddress: COMPANY.address[0],
    addressLocality: "Abuja",
    addressRegion: "FCT",
    addressCountry: "NG",
  },
  areaServed: "Northern Nigeria",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-NG">
      <body className="flex min-h-dvh flex-col antialiased">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ORG_JSON_LD).replace(/</g, "\\u003c") }} />
        <SiteHeader />
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
