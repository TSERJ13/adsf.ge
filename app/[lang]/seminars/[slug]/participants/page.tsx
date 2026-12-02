import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDict } from "@/lib/dict";
import { asLang } from "@/lib/i18n";
import { getPublicParticipants, getSeminarBySlug } from "@/lib/seminars";
import ParticipantsView from "../../../participants/ParticipantsView";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ lang: string; slug: string }>; searchParams: Promise<{ studio?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: getDict(asLang((await params).lang)).participantsTitle };
}

export default async function SeminarParticipants({ params, searchParams }: Props) {
  const { lang: l, slug } = await params;
  const lang = asLang(l);
  const { studio } = await searchParams;
  const s = await getSeminarBySlug(slug);
  if (!s) notFound();
  const rows = await getPublicParticipants(s.slug);
  return <ParticipantsView seminar={s} rows={rows} lang={lang} studio={studio} basePath={`/seminars/${slug}/participants`} />;
}
