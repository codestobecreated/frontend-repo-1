import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import Script from "next/script";
import { Suspense } from "react";
import "./globals.css";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import WebMCPRegistry from "../components/WebMCPRegistry";
import CookieConsent from "../components/CookieConsent";
import AnalyticsEvents from "../components/AnalyticsEvents";
import WhatsAppWidget from "../components/WhatsAppWidget";
import ThankYouPopup from "../components/ThankYouPopup";
import { SITE_URL } from "@/app/ui/baceurl";
import { LOGO_URL, OG_IMAGE_URL, ORG_ID, WEBSITE_ID, jsonLdHtml } from "@/app/ui/seo";
import { topicsFor } from "@/app/ui/pageIndex";
import { SITE_TOPICS } from "@/app/ui/aeo";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800", "900"],
  style: ["normal", "italic"],
  variable: "--font-poppins",
  display: "swap",
  preload: true,
});

export const metadata: Metadata = {
  title: "Relux Electric | EV Charging Station Franchise in India",
  description:
    "Join Relux Electric, India's top EV Charging Station Network. Explore profitable EV franchise opportunities & fast charging infrastructure across India.",
  keywords: [
    "EV charging station franchise",
    "EV charging station franchise in India",
    "EV charging station franchise cost in India",
    "best EV charging franchise in India",
    "zero investment EV charging station",
    "EV charging station near me",
    "EV charging franchise in Tamil Nadu",
    "DC fast charger India",
    "charger as a service",
    "Relux Electric",
    "Unified Bharat e-Charge",
    ...topicsFor("/"),
    ...SITE_TOPICS,
  ],
  metadataBase: new URL(SITE_URL),
  openGraph: {
    title: "Relux Electric EV Charging Station Franchise in India",
    description:
      "Start your EV charging station franchise with Relux Electric. Electric car charging station franchise in India with low investment and high-profit potential.",
    url: `${SITE_URL}/`,
    siteName: "Relux Electric",
    images: [
      {
        url: OG_IMAGE_URL,
        width: 1200,
        height: 630,
        alt: "Relux Electric EV Charging Station Franchise in India",
      },
    ],
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Relux Electric EV Charging Station Franchise in India",
    description:
      "Start your EV charging station franchise with Relux Electric. Electric car charging station franchise in India with low investment and high-profit potential.",
    images: [OG_IMAGE_URL],
    creator: "@reluxelectric",
    site: "@reluxelectric",
  },
  verification: {
    google: [
      "0FtLFyX0EBjDfEpgcmJ8QguEoC4JFLW0ehPFpeZcYAE",
      "h6a9A3nDnraOLjBk7uSACpv5R_yE9a9IMSx-xzR-xe4",
    ],
    other: {
      "msvalidate.01": "304EA8D24CA6F8E230F5CB0E35952A41",
    },
  },
  manifest: "/manifest.json",
  other: {
    "apple-mobile-web-app-title": "Relux Electric EV Charging Station Franchise in India",
    "application-name": "Relux Electric EV Charging Station Franchise in India",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      data-scroll-behavior="smooth"
      className={`${poppins.variable} font-poppins h-full antialiased`}
    >
      <head suppressHydrationWarning>
        {/* WebMCP Origin Trial Token */}
        <meta
          httpEquiv="origin-trial"
          content="Ar3e18jUYYlmpRl2ByRmxAw8GiIq2VfXOWcXMYtpnxChtOF6rRe4YaoKfMgjl1XLP0IqrDXU4JjnTLAcBziP0g8AAABkeyJvcmlnaW4iOiJodHRwczovL3JlbHV4ZWxlY3RyaWMuY29tOjQ0MyIsImZlYXR1cmUiOiJXZWJNQ1AiLCJleHBpcnkiOjE3OTQ4NzM2MDAsImlzU3ViZG9tYWluIjp0cnVlfQ=="
        />
        {/* Poppins is self-hosted by next/font above; the extra Google Fonts stylesheet blocked the first paint */}
        <link rel="dns-prefetch" href="https://www.googletagmanager.com" />
        <link rel="dns-prefetch" href="https://core.reluxelectric.com" />

        {/* Google Consent Mode v2 defaults: runs before any tag. Analytics/ad cookies stay off until the visitor accepts the cookie banner. */}
        <script
          id="consent-default"
          suppressHydrationWarning
          dangerouslySetInnerHTML={{
            __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;var c=null;try{c=localStorage.getItem("relux_cookie_consent")}catch(e){}var g=c==="granted"?"granted":"denied";gtag("consent","default",{ad_storage:g,ad_user_data:g,ad_personalization:g,analytics_storage:g,functionality_storage:"granted",security_storage:"granted",wait_for_update:500});gtag("set","ads_data_redaction",true);`,
          }}
        />

        {/* Google tag (gtag.js): lazyOnload, after the page has loaded, so it doesn't delay the first paint on mobile.
            Events sent before it loads wait in dataLayer and are delivered once it arrives. */}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-CDC35ZMGSP"
          strategy="lazyOnload"
        />
        <Script id="google-analytics" strategy="lazyOnload">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-CDC35ZMGSP');
            // Consent defaults are set in #consent-default above; the cookie banner sends the update.
          `}
        </Script>

        {/* Microsoft Clarity - lazyOnload to prevent mobile INP delays */}
        <Script id="microsoft-clarity" strategy="lazyOnload">
          {`
            (function(c,l,a,r,i,t,y){
              c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments) };
              t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
              y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
            })(window, document, "clarity", "script", "x7svvu0heh");
            (function(){var c=null;try{c=localStorage.getItem("relux_cookie_consent")}catch(e){}var g=c==="granted"?"granted":"denied";window.clarity("consentv2",{ad_Storage:g,analytics_Storage:g});})();
          `}
        </Script>

        {/* Facebook Pixel Code */}
        <Script id="facebook-pixel" strategy="lazyOnload">
          {`
            !(function (f, b, e, v, n, t, s) {
              if (f.fbq) return;
              n = f.fbq = function () {
                n.callMethod
                  ? n.callMethod.apply(n, arguments)
                  : n.queue.push(arguments);
              };
              if (!f._fbq) f._fbq = n;
              n.push = n;
              n.loaded = !0;
              n.version = "2.0";
              n.queue = [];
              t = b.createElement(e);
              t.async = !0;
              t.src = v;
              s = b.getElementsByTagName(e)[0];
              s.parentNode.insertBefore(t, s);
            })(
              window,
              document,
              "script",
              "https://connect.facebook.net/en_US/fbevents.js"
            );
            (function(){var c=null;try{c=localStorage.getItem("relux_cookie_consent")}catch(e){}window.fbq("consent",c==="granted"?"grant":"revoke");})();
          `}
        </Script>
      </head>
      <body
        suppressHydrationWarning
        className={`min-h-full flex flex-col pt-24 bg-black font-poppins ${poppins.className}`}
        style={{ fontFamily: '"Poppins", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif' }}
      >
        {/* JSON-LD Structured Data Schema */}
        <script
          type="application/ld+json"
          suppressHydrationWarning
          dangerouslySetInnerHTML={{
            __html: jsonLdHtml({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "WebSite",
                  "@id": WEBSITE_ID,
                  "inLanguage": "en-IN",
                  "name": "Relux Electric",
                  "alternateName": [
                    "Relux Electric EV Charging Station Franchise",
                    "Relux Electric India"
                  ],
                  "url": SITE_URL,
                  "publisher": { "@id": ORG_ID }
                },
                {
                  "@type": "Organization",
                  "@id": ORG_ID,
                  "name": "Relux Electric",
                  "legalName": "RELUX ELECTRIC PRIVATE LIMITED",
                  "identifier": { "@type": "PropertyValue", "propertyID": "CIN", "value": "U34202TN2022PTC150346" },
                  "foundingDate": "2009",
                  "url": SITE_URL,
                  "logo": { "@type": "ImageObject", "url": LOGO_URL, "width": 512, "height": 512 },
                  "image": OG_IMAGE_URL,
                  "alternateName": ["Relux", "Relux EV", "RELUX"],
                  "description": "Chennai-based EV charging network operator and DC fast-charger company offering EV charging station franchises, a zero-investment host programme and Charger as a Service across India.",
                  "areaServed": { "@type": "Country", "name": "India" },
                  "telephone": "+91-9884866993",
                  "email": "enquiry@reluxelectric.com",
                  "address": {
                    "@type": "PostalAddress",
                    "streetAddress": "No:16/8, PRV Towers, Ground floor, Grand Southern Trunk Rd, Ramapuram, Guindy",
                    "addressLocality": "Chennai",
                    "addressRegion": "Tamil Nadu",
                    "postalCode": "600032",
                    "addressCountry": "IN"
                  },
                  "hasMap": "https://www.google.com/maps/search/?api=1&query=Relux+Electric+PRV+Towers+Ramapuram+Guindy+Chennai",
                  // Leadership as published on /about; headcount as provided by Relux (1000+).
                  "employee": [
                    {
                      "@type": "Person",
                      "@id": `${SITE_URL}/about#karthikeyan-s`,
                      "name": "Karthikeyan S.",
                      "jobTitle": "Managing Director",
                      "worksFor": { "@id": ORG_ID }
                    }
                  ],
                  "numberOfEmployees": { "@type": "QuantitativeValue", "minValue": 1000, "unitText": "employees" },
                  "contactPoint": {
                    "@type": "ContactPoint",
                    "telephone": "+91-9884866993",
                    "email": "enquiry@reluxelectric.com",
                    "contactType": "customer service",
                    "areaServed": "IN",
                    "availableLanguage": ["English", "Tamil", "Hindi"]
                  },
                  "sameAs": [
                    "https://www.facebook.com/reluxelectric",
                    "https://www.instagram.com/reluxelectric/",
                    "https://www.linkedin.com/company/reluxelectric/",
                    "https://www.youtube.com/@reluxelectric7550",
                    "https://x.com/reluxelectric",
                    "https://apps.apple.com/app/id1552174323",
                    "https://play.google.com/store/apps/details?id=com.namp.relux"
                  ],
                  "knowsAbout": [
                    ...SITE_TOPICS,
                    "Electric Vehicle Charging Infrastructure",
                    "EV Charging Station Franchise",
                    "Fast & High-Speed AC/DC Chargers",
                    "Range Anxiety Relief for EV Owners",
                    "OCPP Charging Protocol",
                    "Unified Bharat e-Charge Protocol (UBC)",
                    "Beckn Protocol EV Charging",
                    "Zero-Investment Partnership Models",
                    "State & Institutional EV Infrastructure Deployments (TNGECL, GCC Chennai)",
                    "Clean Energy & E-Mobility"
                  ]
                }
              ]
            })
          }}
        />
        <WebMCPRegistry />
        {/* Skip to content link for accessibility */}
        <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:top-0 focus:left-0 focus:z-50 focus:bg-white focus:text-black focus:px-4 focus:py-2">
          Skip to main content
        </a>
        <Navbar />
        <main id="main-content" suppressHydrationWarning className="grow">{children}</main>
        <Footer />
        <WhatsAppWidget />
        <CookieConsent />
        <AnalyticsEvents />
        {/* Reads the URL's search params, so it needs its own Suspense boundary in the static export */}
        <Suspense fallback={null}>
          <ThankYouPopup />
        </Suspense>
      </body>
    </html>
  );
}

