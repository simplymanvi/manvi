import type { Metadata, Viewport } from "next";
import { Fira_Sans } from "next/font/google";
import { Bar } from "@/app/components/bar";
import { Footer } from "@/app/components/footer";
import { PageFade } from "@/app/components/page-fade";
import { Preloader } from "@/app/components/preloader";
import { SmoothScroll } from "@/app/components/smooth-scroll";
import { siteUrl } from "@/lib/stories";
import { PRELOADED_KEY } from "@/lib/preloader";
import "lenis/dist/lenis.css";
import "./globals.css";

const fira = Fira_Sans({
  variable: "--font-fira",
  subsets: ["latin", "latin-ext"],
  weight: ["400"],
  display: "swap",
});

const description =
  "Manvi Bhatnagar is a stylist and creative consultant based in Paris, France, and fashion editor of Exhibition Magazine.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Manvi Bhatnagar, stylist and creative consultant, Paris",
    template: "%s, Manvi Bhatnagar",
  },
  description,
  openGraph: {
    type: "website",
    siteName: "Manvi Bhatnagar",
    title: "Manvi Bhatnagar",
    description,
    images: [{ url: "/og.jpg", width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={fira.variable} style={{ viewTransitionName: "root" }} suppressHydrationWarning>
      <body className="flex min-h-dvh flex-col">
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(sessionStorage.getItem("${PRELOADED_KEY}"))document.documentElement.setAttribute("data-preloaded","")}catch(e){}`,
          }}
        />
        <noscript>
          <style>{".preloader{display:none}"}</style>
        </noscript>
        <Preloader />
        {children}
        <Footer year={new Date().getFullYear()} />
        <Bar />
        <PageFade />
        <SmoothScroll />
      </body>
    </html>
  );
}
