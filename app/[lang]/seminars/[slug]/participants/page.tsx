import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDict } from "@/lib/dict";
import { asLang } from "@/lib/i18n";
import { getPublicParticipants, getSeminarBySlug } from "@/lib/seminars";
import ParticipantsView from "../../ParticipantsView";

// Public list (not in the menu, kept out of search engines).
export const dynamic = "force-dynamic";

type Props = { params: Promise<{ lang: string; slug: string }>; searchParams: Promise<{ studio?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: getDict(asLang((await params).lang)).participantsTitle, robots: { index: false, follow: false } };
}

export default async function SeminarParticipants({ params, searchParams }: Props) {
  const { lang: l, slug } = await params;
  const lang = asLang(l);
  const { studio } = await searchParams;
  const [s, rows] = await Promise.all([getSeminarBySlug(slug), getPublicParticipants(slug)]);
  if (!s) notFound();
  return <ParticipantsView seminar={s} rows={rows} lang={lang} studio={studio} basePath={`/seminars/${slug}/participants`} />;
}
