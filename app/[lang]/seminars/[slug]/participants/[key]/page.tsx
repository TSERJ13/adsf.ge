import { redirect } from "next/navigation";
import { href, asLang } from "@/lib/i18n";

// Old links with a secret code: the list is public now.
export default async function OldParticipantsLink({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang, slug } = await params;
  redirect(href(asLang(lang), `/seminars/${slug}/participants`));
}
