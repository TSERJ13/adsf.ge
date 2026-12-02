import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDict } from "@/lib/dict";
import { asLang, type LangParams } from "@/lib/i18n";
import { currentSeminar, getPublicParticipants } from "@/lib/seminars";
import ParticipantsView from "./ParticipantsView";

export const dynamic = "force-dynamic";

type Props = LangParams & { searchParams: Promise<{ studio?: string }> };

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  return { title: getDict(asLang((await params).lang)).participantsTitle };
}

export default async function ParticipantsPage({ params, searchParams }: Props) {
  const lang = asLang((await params).lang);
  const { studio } = await searchParams;
  const s = await currentSeminar();
  if (!s) notFound();
  const rows = await getPublicParticipants(s.slug);
  return <ParticipantsView seminar={s} rows={rows} lang={lang} studio={studio} basePath="/participants" />;
}
