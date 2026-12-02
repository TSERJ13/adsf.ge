"use server";

import { getSeminar, groupLabel, groupTime, kindLabels, participants } from "@/content/seminars";
import { sendEmail } from "@/lib/email";
import { seminarConfirmationEmail } from "@/lib/emails/seminarConfirmation";
import { site } from "@/content/site";
import { createClient } from "@/lib/supabase/server";

export type SeminarFormState = { ok: boolean; error?: string; summary?: string } | null;

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const year = (v: string) => (/^\d{4}$/.test(v) ? Number(v) : NaN);
const thisYear = new Date().getFullYear();
const validYear = (y: number) => y >= 1930 && y <= thisYear;

export async function submitSeminar(_prev: SeminarFormState, form: FormData): Promise<SeminarFormState> {
  if (str(form, "website")) return { ok: true }; // honeypot

  const seminar = getSeminar(str(form, "seminar"));
  if (!seminar || !seminar.registrationOpen) return { ok: false, error: "რეგისტრაცია დახურულია." };

  const studio = str(form, "studio");
  if (!seminar.studios.includes(studio)) return { ok: false, error: "აირჩიეთ სტუდია." };

  const group = seminar.groups.find((g) => g.id === str(form, "group"));
  if (!group) return { ok: false, error: "აირჩიეთ ჯგუფი." };

  let kind: "solo" | "couple" | "teacher";
  if (group.kind === "both") {
    const k = str(form, "kind");
    if (k !== "solo" && k !== "couple") return { ok: false, error: "აირჩიეთ: სოლო თუ წყვილი." };
    kind = k;
  } else {
    kind = group.kind;
  }

  const p1_first = str(form, "p1_first");
  const p1_last = str(form, "p1_last");
  const p1y = year(str(form, "p1_birth_year"));
  if (!p1_first || !p1_last) return { ok: false, error: "მიუთითეთ სახელი და გვარი." };
  if (kind !== "teacher" && !validYear(p1y)) return { ok: false, error: "მიუთითეთ დაბადების წელი (მაგ. 2014)." };

  let p2_first: string | null = null;
  let p2_last: string | null = null;
  let p2y: number | null = null;
  if (kind === "couple") {
    p2_first = str(form, "p2_first");
    p2_last = str(form, "p2_last");
    p2y = year(str(form, "p2_birth_year"));
    if (!p2_first || !p2_last) return { ok: false, error: "მიუთითეთ პარტნიორის სახელი და გვარი." };
    if (!validYear(p2y)) return { ok: false, error: "მიუთითეთ პარტნიორის დაბადების წელი." };
  }

  const email = str(form, "email");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, error: "ელ-ფოსტა არასწორია." };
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
    return { ok: false, error: "ვერ გაიგზავნა. სცადეთ თავიდან." };
  }

  const names =
    kind === "couple" ? `${p1_first} ${p1_last} / ${p2_first} ${p2_last}` : `${p1_first} ${p1_last}`;
  const summary = `${names} — ${groupLabel(seminar, group.id)} (${kindLabels[kind]}), სტუდია: ${studio}. საფასური: ${fee} ₾.`;

  await sendEmail(
    email,
    `რეგისტრაციის დადასტურება — ${seminar.title}`,
    seminarConfirmationEmail({
      seminarTitle: seminar.title,
      dates: seminar.dates,
      names,
      groupTime: groupTime(group),
      groupLabel: group.label,
      coach: group.sessions.map((x) => `${x.coach} (${x.time})`).join(", "),
      kind: kindLabels[kind],
      studio,
      fee,
      feeNote: seminar.feeNote,
      siteUrl: site.url,
    }),
  );

  return { ok: true, summary };
}
