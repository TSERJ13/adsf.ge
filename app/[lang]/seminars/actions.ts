"use server";

import { groupTime, kindLabels, participants, seminarDates } from "@/content/seminars";
import { site } from "@/content/site";
import { getDict } from "@/lib/dict";
import { sendEmail } from "@/lib/email";
import { seminarConfirmationEmail } from "@/lib/emails/seminarConfirmation";
import { asLang, href, tr } from "@/lib/i18n";
import { getSeminarBySlug } from "@/lib/seminars";
import { createClient } from "@/lib/supabase/server";

export type SeminarFormState = { ok: boolean; error?: string; summary?: string } | null;

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const year = (v: string) => (/^\d{4}$/.test(v) ? Number(v) : NaN);
const validYear = (y: number) => y >= 1930 && y <= new Date().getFullYear();

export async function submitSeminar(_prev: SeminarFormState, form: FormData): Promise<SeminarFormState> {
  if (str(form, "website")) return { ok: true }; // honeypot

  const lang = asLang(str(form, "lang"));
  const t = getDict(lang);

  const seminar = await getSeminarBySlug(str(form, "seminar"));
  if (!seminar || !seminar.registrationOpen) return { ok: false, error: t.errClosed };

  const studio = str(form, "studio");
  if (!seminar.studios.includes(studio)) return { ok: false, error: t.errStudio };

  const group = seminar.groups.find((g) => g.id === str(form, "group"));
  if (!group) return { ok: false, error: t.errGroup };

  let kind: "solo" | "couple" | "teacher";
  if (group.kind === "both") {
    const k = str(form, "kind");
    if (k !== "solo" && k !== "couple") return { ok: false, error: t.errKind };
    kind = k;
  } else {
    kind = group.kind;
  }

  const p1_first = str(form, "p1_first");
  const p1_last = str(form, "p1_last");
  const p1y = year(str(form, "p1_birth_year"));
  if (!p1_first || !p1_last) return { ok: false, error: t.errName };
  if (kind !== "teacher" && !validYear(p1y)) return { ok: false, error: t.errYear };

  let p2_first: string | null = null;
  let p2_last: string | null = null;
  let p2y: number | null = null;
  if (kind === "couple") {
    p2_first = str(form, "p2_first");
    p2_last = str(form, "p2_last");
    p2y = year(str(form, "p2_birth_year"));
    if (!p2_first || !p2_last) return { ok: false, error: t.errPartnerName };
    if (!validYear(p2y)) return { ok: false, error: t.errPartnerYear };
  }

  const email = str(form, "email");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, error: t.errEmail };
  const phone = str(form, "phone") || null;

  const fee = participants(kind) * seminar.feePerPerson;
  const supabase = await createClient();
  const { error } = await supabase.from("adsf_seminar_registrations").insert({
    seminar: seminar.slug,
    studio,
    group_id: group.id,
    kind,
    p1_first,
    p1_last,
    p1_birth_year: Number.isNaN(p1y) ? null : p1y,
    p2_first,
    p2_last,
    p2_birth_year: p2y,
    email,
    phone,
    fee,
  });
  if (error) {
    console.error("seminar insert failed", error);
    return { ok: false, error: t.errSend };
  }

  const names = kind === "couple" ? `${p1_first} ${p1_last} / ${p2_first} ${p2_last}` : `${p1_first} ${p1_last}`;
  const label = tr(group.label, lang);
  const summary = `${names} — ${label}, ${groupTime(group)} (${kindLabels[lang][kind]}), ${t.studio}: ${studio}. ${fee} ₾.`;

  await sendEmail(
    email,
    t.mailSubject(tr(seminar.title, lang)),
    seminarConfirmationEmail({
      t,
      lang,
      seminarTitle: tr(seminar.title, lang),
      dates: seminarDates(seminar, lang),
      names,
      groupTime: groupTime(group),
      groupLabel: label,
      coach: group.sessions.map((x) => (group.sessions.length > 1 ? `${x.coach} (${x.time})` : x.coach)).join(", "),
      kind: kindLabels[lang][kind],
      studio,
      fee,
      feeNote: tr(seminar.feeNote, lang),
      scheduleUrl: site.url + href(lang, `/seminars/${seminar.slug}`),
      siteUrl: site.url,
      orgName: site.headerLines[lang] as [string, string],
      orgFull: tr(site.nameShort, lang),
    }),
  );

  return { ok: true, summary };
}
