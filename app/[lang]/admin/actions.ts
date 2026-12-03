"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { GroupKind, SeminarGroup } from "@/content/seminars";
import { createClient, getAdmin } from "@/lib/supabase/server";

export async function signIn(_prev: string | null, form: FormData): Promise<string | null> {
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: String(form.get("email") ?? "").trim(),
    password: String(form.get("password") ?? ""),
  });
  if (error) return "ელ-ფოსტა ან პაროლი არასწორია.";
  redirect("/admin");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

// Public pages read seminars with a short cache; refresh them after any change.
function refreshPublic() {
  revalidatePath("/", "layout");
}

export async function setStatus(form: FormData) {
  const { supabase, isAdmin } = await getAdmin();
  if (!isAdmin) return;
  const status = String(form.get("status") ?? "");
  if (!["new", "paid", "cancelled"].includes(status)) return;
  await supabase.from("adsf_seminar_registrations").update({ status }).eq("id", String(form.get("id") ?? ""));
  revalidatePath("/admin", "layout");
}

export async function deleteRegistration(form: FormData) {
  const { supabase, isAdmin } = await getAdmin();
  if (!isAdmin) return;
  await supabase.from("adsf_seminar_registrations").delete().eq("id", String(form.get("id") ?? ""));
  revalidatePath("/admin", "layout");
}

export async function toggleRegistration(form: FormData) {
  const { supabase, isAdmin } = await getAdmin();
  if (!isAdmin) return;
  const id = String(form.get("id") ?? "");
  const open = form.get("open") === "1";
  await supabase.from("adsf_seminars").update({ registration_open: open }).eq("id", id);
  revalidatePath("/admin", "layout");
  refreshPublic();
}

export type SaveState = { error?: string } | null;

type Payload = {
  id?: string;
  slug: string;
  title: { ka: string; ru: string; en: string };
  startDate: string;
  endDate: string;
  registrationOpen: boolean;
  feePerPerson: number;
  feeNote: { ka: string; ru: string; en: string };
  note: { ka: string; ru: string; en: string };
  studios: string[];
  breaks: string[];
  groups: SeminarGroup[];
};

const KINDS: GroupKind[] = ["solo", "couple", "both", "teacher"];
const isDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v);
const isTime = (v: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(v);
const clean = (v: unknown, max = 300) => String(v ?? "").trim().slice(0, max);
const cleanL = (l: Partial<Payload["title"]> | undefined, max = 300) => ({
  ka: clean(l?.ka, max),
  ru: clean(l?.ru, max),
  en: clean(l?.en, max),
});

export async function saveSeminar(_prev: SaveState, form: FormData): Promise<SaveState> {
  const { supabase, isAdmin } = await getAdmin();
  if (!isAdmin) return { error: "ადმინის უფლება არ გაქვთ." };

  let p: Payload;
  try {
    p = JSON.parse(String(form.get("data") ?? ""));
  } catch {
    return { error: "მონაცემები ვერ წავიკითხე." };
  }

  const title = cleanL(p.title, 160);
  if (!title.ka) return { error: "ჩაწერეთ სემინარის სახელი ქართულად." };
  if (!isDate(p.startDate) || !isDate(p.endDate)) return { error: "მიუთითეთ დაწყების და დასრულების თარიღი." };
  if (p.endDate < p.startDate) return { error: "დასრულების თარიღი დაწყებამდეა." };
  const fee = Math.round(Number(p.feePerPerson));
  if (!Number.isFinite(fee) || fee < 0 || fee > 100000) return { error: "საფასური არასწორია." };

  const studios = Array.from(new Set((p.studios ?? []).map((s) => clean(s, 80)).filter(Boolean)));
  if (studios.length === 0) return { error: "დაამატეთ მინიმუმ ერთი სტუდია." };

  const breaks = (p.breaks ?? []).map((b) => clean(b, 5)).filter(Boolean);
  if (breaks.some((b) => !isTime(b))) return { error: "დასვენების დრო ჩაწერეთ ასე: 13:00." };

  const groups: SeminarGroup[] = [];
  for (const [i, g] of (p.groups ?? []).entries()) {
    const label = cleanL(g.label, 120);
    if (!label.ka) return { error: `ჯგუფი №${i + 1}: ჩაწერეთ სახელი ქართულად.` };
    if (!KINDS.includes(g.kind)) return { error: `ჯგუფი №${i + 1}: აირჩიეთ ტიპი.` };
    const sessions = (g.sessions ?? [])
      .map((s) => ({ time: clean(s.time, 5), coach: clean(s.coach, 60) }))
      .filter((s) => s.time || s.coach);
    if (sessions.length === 0) return { error: `ჯგუფი №${i + 1}: დაამატეთ დრო და მწვრთნელი.` };
    if (sessions.some((s) => !isTime(s.time))) return { error: `ჯგუფი №${i + 1}: დრო ჩაწერეთ ასე: 14:00.` };
    if (sessions.some((s) => !s.coach)) return { error: `ჯგუფი №${i + 1}: მიუთითეთ მწვრთნელი.` };
    const id = /^[a-z0-9-]{1,40}$/.test(String(g.id ?? "")) ? String(g.id) : `g-${crypto.randomUUID().slice(0, 8)}`;
    groups.push({ id, label, kind: g.kind, sessions });
  }
  if (groups.length === 0) return { error: "დაამატეთ მინიმუმ ერთი ჯგუფი." };
  if (new Set(groups.map((g) => g.id)).size !== groups.length) return { error: "ჯგუფების იდენტიფიკატორები მეორდება." };

  const row = {
    title,
    start_date: p.startDate,
    end_date: p.endDate,
    registration_open: !!p.registrationOpen,
    fee_per_person: fee,
    fee_note: cleanL(p.feeNote),
    note: cleanL(p.note, 600),
    studios,
    breaks,
    groups,
  };

  // The seminar's URL name: adsf.ge/seminars/<slug>
  const slug = clean(p.slug, 60).toLowerCase();
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) || slug.length < 2) {
    return { error: "ბმულის სახელი: მხოლოდ ლათინური ასოები, ციფრები და ტირე (მაგ. seminari-dekemberi-2026)." };
  }
  const { data: clash } = await supabase.from("adsf_seminars").select("id").eq("slug", slug).maybeSingle();
  if (clash && clash.id !== p.id) return { error: "ეს ბმულის სახელი უკვე დაკავებულია სხვა სემინარზე." };

  let id = p.id;
  if (id) {
    const { data: old } = await supabase.from("adsf_seminars").select("slug").eq("id", id).maybeSingle();
    const { error } = await supabase.from("adsf_seminars").update({ ...row, slug }).eq("id", id);
    if (error) return { error: `ვერ შეინახა: ${error.message}` };
    // Registrations point at the seminar by its slug: move them along when it changes.
    if (old && old.slug !== slug) {
      await supabase.from("adsf_seminar_registrations").update({ seminar: slug }).eq("seminar", old.slug);
    }
  } else {
    const { data, error } = await supabase.from("adsf_seminars").insert({ ...row, slug }).select("id").single();
    if (error) return { error: `ვერ შეინახა: ${error.message}` };
    id = data.id;
  }

  revalidatePath("/admin", "layout");
  refreshPublic();
  redirect(`/admin/seminars/${id}`);
}

export async function deleteSeminar(form: FormData) {
  const { supabase, isAdmin } = await getAdmin();
  if (!isAdmin) return;
  const id = String(form.get("id") ?? "");
  const { data: s } = await supabase.from("adsf_seminars").select("slug").eq("id", id).maybeSingle();
  if (!s) return;
  await supabase.from("adsf_seminar_registrations").delete().eq("seminar", s.slug);
  await supabase.from("adsf_seminars").delete().eq("id", id);
  revalidatePath("/admin", "layout");
  refreshPublic();
  redirect("/admin");
}

export type RegEditState = { error?: string } | null;

/** Admin edit of one seminar registration. */
export async function updateRegistration(_prev: RegEditState, form: FormData): Promise<RegEditState> {
  const { supabase, isAdmin } = await getAdmin();
  if (!isAdmin) return { error: "ადმინის უფლება არ გაქვთ." };

  const str = (k: string) => String(form.get(k) ?? "").trim();
  const id = str("id");
  const seminarId = str("seminarId");
  const { data: sem } = await supabase.from("adsf_seminars").select("slug, studios, groups, fee_per_person").eq("id", seminarId).maybeSingle();
  if (!sem) return { error: "სემინარი ვერ მოიძებნა." };

  const studio = str("studio");
  if (!sem.studios.includes(studio)) return { error: "აირჩიეთ სტუდია." };
  const group = (sem.groups as SeminarGroup[]).find((g) => g.id === str("group"));
  if (!group) return { error: "აირჩიეთ ჯგუფი." };

  let kind = str("kind");
  if (group.kind !== "both") kind = group.kind;
  if (!["solo", "couple", "teacher"].includes(kind)) return { error: "აირჩიეთ: სოლო თუ წყვილი." };

  const year = (k: string) => {
    const v = str(k);
    if (!v) return null;
    const n = Number(v);
    return /^\d{4}$/.test(v) && n >= 1930 && n <= new Date().getFullYear() ? n : NaN;
  };
  const p1y = year("p1_birth_year");
  const p2y = kind === "couple" ? year("p2_birth_year") : null;
  if (Number.isNaN(p1y) || Number.isNaN(p2y)) return { error: "დაბადების წელი ჩაწერეთ ოთხნიშნა რიცხვით (მაგ. 2014)." };

  const row = {
    studio,
    group_id: group.id,
    kind,
    p1_first: str("p1_first"),
    p1_last: str("p1_last"),
    p1_birth_year: p1y,
    p2_first: kind === "couple" ? str("p2_first") || null : null,
    p2_last: kind === "couple" ? str("p2_last") || null : null,
    p2_birth_year: p2y,
    email: str("email"),
    phone: str("phone") || null,
    status: str("status"),
    fee: (kind === "couple" ? 2 : 1) * sem.fee_per_person,
  };
  if (!row.p1_first || !row.p1_last) return { error: "მიუთითეთ სახელი და გვარი." };
  if (kind !== "teacher" && row.p1_birth_year === null) return { error: "მიუთითეთ დაბადების წელი." };
  if (kind === "couple" && (!row.p2_first || !row.p2_last || row.p2_birth_year === null)) {
    return { error: "მიუთითეთ პარტნიორის სახელი, გვარი და დაბადების წელი." };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(row.email)) return { error: "ელ-ფოსტა არასწორია." };
  if (!["new", "paid", "cancelled"].includes(row.status)) return { error: "სტატუსი არასწორია." };

  const { error } = await supabase.from("adsf_seminar_registrations").update(row).eq("id", id).eq("seminar", sem.slug);
  if (error) return { error: `ვერ შეინახა: ${error.message}` };
  revalidatePath("/admin", "layout");
  const back = str("back");
  redirect(back.startsWith("/admin/") ? back : `/admin/seminars/${seminarId}`);
}

/** Tick/untick a registration as paid (payments checklist). Cancelled ones are left alone. */
export async function setPaid(id: string, paid: boolean): Promise<{ ok: boolean }> {
  const { supabase, isAdmin } = await getAdmin();
  if (!isAdmin) return { ok: false };
  const { error } = await supabase
    .from("adsf_seminar_registrations")
    .update({ status: paid ? "paid" : "new" })
    .eq("id", id)
    .neq("status", "cancelled");
  revalidatePath("/admin", "layout");
  return { ok: !error };
}
