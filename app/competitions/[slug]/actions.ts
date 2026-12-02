"use server";

import { getCompetition } from "@/content/competitions";
import { ageCategories, disciplines } from "@/content/registration";
import { createClient } from "@/lib/supabase/server";

export type FormState = { ok: boolean; error?: string } | null;

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const isDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v);

export async function submitRegistration(_prev: FormState, form: FormData): Promise<FormState> {
  // Honeypot: real people leave this hidden field empty.
  if (str(form, "website")) return { ok: true };

  const competition = getCompetition(str(form, "competition"));
  if (!competition || !competition.registrationOpen) {
    return { ok: false, error: "ამ შეჯიბრებაზე რეგისტრაცია დახურულია." };
  }

  const row = {
    competition_slug: competition.slug,
    partner1_name: str(form, "partner1_name"),
    partner1_birth: str(form, "partner1_birth"),
    partner2_name: str(form, "partner2_name") || null,
    partner2_birth: str(form, "partner2_birth") || null,
    club: str(form, "club"),
    coach: str(form, "coach"),
    age_category: str(form, "age_category"),
    discipline: str(form, "discipline"),
    phone: str(form, "phone"),
    email: str(form, "email"),
    note: str(form, "note") || null,
  };

  if (row.partner1_name.length < 2) return { ok: false, error: "მიუთითეთ სპორტსმენის სახელი და გვარი." };
  if (!isDate(row.partner1_birth)) return { ok: false, error: "მიუთითეთ დაბადების თარიღი." };
  if (row.partner2_name && !isDate(row.partner2_birth ?? "")) {
    return { ok: false, error: "მიუთითეთ პარტნიორის დაბადების თარიღი." };
  }
  if (!row.partner2_name) row.partner2_birth = null;
  if (!row.club || !row.coach) return { ok: false, error: "მიუთითეთ კლუბი და მწვრთნელი." };
  if (!ageCategories.includes(row.age_category)) return { ok: false, error: "აირჩიეთ ასაკობრივი კატეგორია." };
  if (!disciplines.includes(row.discipline)) return { ok: false, error: "აირჩიეთ დისციპლინა." };
  if (row.phone.length < 5) return { ok: false, error: "მიუთითეთ ტელეფონი." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(row.email)) return { ok: false, error: "ელ-ფოსტა არასწორია." };
  if (row.note && row.note.length > 1000) return { ok: false, error: "შენიშვნა ძალიან გრძელია." };

  const supabase = await createClient();
  const { error } = await supabase.from("adsf_registrations").insert(row);
  if (error) {
    console.error("registration insert failed", error);
    return { ok: false, error: "ვერ გაიგზავნა. სცადეთ თავიდან ან დაგვიკავშირდით." };
  }
  return { ok: true };
}
