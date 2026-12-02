import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { asLang, href, tr } from "@/lib/i18n";
import { getSeminarBySlug, listSeminars } from "@/lib/seminars";
import SeminarView from "../SeminarView";

export const dynamicParams = true;
export const revalidate = 60;
export const generateStaticParams = () => [];

type Props = { params: Promise<{ lang: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  const s = await getSeminarBySlug(slug);
  return s ? { title: tr(s.title, asLang(lang)) } : {};
}

export default async function SeminarPage({ params }: Props) {
  const { lang: l, slug } = await params;
  const lang = asLang(l);
  const [s, all] = await Promise.all([getSeminarBySlug(slug), listSeminars()]);
  if (!s) redirect(href(lang, "/seminars"));
  return <SeminarView seminar={s} others={all.filter((x) => x.id !== s.id)} lang={lang} />;
}
