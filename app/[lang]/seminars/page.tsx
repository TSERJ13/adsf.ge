import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { tr, asLang, type LangParams } from "@/lib/i18n";
import { currentSeminar, listSeminars } from "@/lib/seminars";
import SeminarView from "./SeminarView";

export const revalidate = 60;

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  const lang = asLang((await params).lang);
  const s = await currentSeminar();
  return s ? { title: tr(s.title, lang) } : {};
}

export default async function SeminarsPage({ params }: LangParams) {
  const lang = asLang((await params).lang);
  const [s, all] = await Promise.all([currentSeminar(), listSeminars()]);
  if (!s) notFound();
  return <SeminarView seminar={s} others={all.filter((x) => x.id !== s.id)} lang={lang} />;
}
