import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  Noto_Sans,
  Noto_Sans_Georgian,
  Noto_Serif,
  Noto_Serif_Georgian,
  Playfair_Display,
} from "next/font/google";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import LangSwitcher from "@/components/LangSwitcher";
import { site } from "@/content/site";
import { isLang, locales, tr } from "@/lib/i18n";
import "../globals.css";

const sans = Noto_Sans_Georgian({ subsets: ["georgian", "latin"], weight: ["300", "400", "500", "600"], variable: "--f-sans" });
const serif = Noto_Serif_Georgian({ subsets: ["georgian", "latin"], weight: ["500", "700"], variable: "--f-serif" });
// Georgian fonts have no Cyrillic: these fill in Russian text.
const sansCyr = Noto_Sans({ subsets: ["cyrillic", "latin"], weight: ["300", "400", "500", "600"], variable: "--f-sans-cyr" });
const serifCyr = Noto_Serif({ subsets: ["cyrillic", "latin"], weight: ["500", "700"], variable: "--f-serif-cyr" });
const display = Playfair_Display({ subsets: ["latin", "cyrillic"], weight: ["500", "600"], variable: "--f-display" });

export const generateStaticParams = () => locales.map((lang) => ({ lang }));

type Props = { children: React.ReactNode; params: Promise<{ lang: string }> };

export const viewport = { themeColor: "#F8F5EF" };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  return {
    metadataBase: new URL(site.url),
    title: { default: `${site.shortName} — ${tr(site.nameShort, lang)}`, template: `%s · ${site.shortName}` },
    description: tr(site.name, lang),
    icons: { icon: "/icon.png", apple: "/apple-touch-icon-v2.png" },
    manifest: "/manifest.webmanifest",
    // Name and look when saved to the phone's home screen.
    appleWebApp: { capable: true, title: "აჭარის ა.რ სპორტული ცეკვების ფედერაცია", statusBarStyle: "default" },
    alternates: { languages: { ka: "/", ru: "/ru", en: "/en" } },
    openGraph: {
      siteName: site.shortName,
      locale: { ka: "ka_GE", ru: "ru_RU", en: "en_US" }[lang],
      type: "website",
      images: ["/logo.png"],
    },
  };
}

export default async function RootLayout({ children, params }: Props) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const fonts = [sans, serif, sansCyr, serifCyr, display].map((f) => f.variable).join(" ");
  return (
    <html lang={lang} className={fonts}>
      <body>
        <Header lang={lang} />
        <main>{children}</main>
        <Footer lang={lang} />
        <LangSwitcher lang={lang} />
      </body>
    </html>
  );
}
