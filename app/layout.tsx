import type { Metadata } from "next";
import { Noto_Sans_Georgian, Noto_Serif_Georgian, Playfair_Display } from "next/font/google";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { site } from "@/content/site";
import "./globals.css";

const sans = Noto_Sans_Georgian({
  subsets: ["georgian", "latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--f-sans",
});
const serif = Noto_Serif_Georgian({
  subsets: ["georgian", "latin"],
  weight: ["500", "700"],
  variable: "--f-serif",
});
const display = Playfair_Display({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--f-display",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.shortName} — ${site.nameShort}`, template: `%s · ${site.shortName}` },
  description: `${site.name} — ოფიციალური საიტი. შეჯიბრებები, სიახლეები, კლუბები.`,
  openGraph: { siteName: site.shortName, locale: "ka_GE", type: "website", images: ["/logo.png"] },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ka" className={`${sans.variable} ${serif.variable} ${display.variable}`}>
      <body>
        <Header />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
