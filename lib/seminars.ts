import { createClient as createSupabase } from "@supabase/supabase-js";
import type { Seminar } from "@/content/seminars";
import type { L } from "@/lib/i18n";
import { SUPABASE_ANON_KEY, SUPABASE_URL } from "./supabase/env";

// Cookie-less client for public reads (seminars are public).
const publicDb = () => createSupabase(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: false } });

type Row = {
  id: string;
  slug: string;
  title: L;
  start_date: string;
  end_date: string;
  registration_open: boolean;
  fee_per_person: number;
  fee_note: L;
  note: L;
  studios: string[];
  groups: Seminar["groups"];
  breaks: string[];
  participants_key?: string;
};

const emptyL: L = { ka: "", ru: "", en: "" };
// Public columns only (participants_key is not readable by visitors).
const PUBLIC_COLS = "id, slug, title, start_date, end_date, registration_open, fee_per_person, fee_note, note, studios, groups, breaks";

/** Map a DB row; the private participants key is only kept for admin pages (withKey). */
export function toSeminar(r: Row, withKey = false): Seminar {
  return {
    id: r.id,
    slug: r.slug,
    title: { ...emptyL, ...r.title },
    startDate: r.start_date,
    endDate: r.end_date,
    registrationOpen: r.registration_open,
    feePerPerson: r.fee_per_person,
    feeNote: { ...emptyL, ...r.fee_note },
    note: { ...emptyL, ...r.note },
    studios: r.studios ?? [],
    groups: r.groups ?? [],
    breaks: r.breaks ?? [],
    participantsKey: withKey ? r.participants_key : undefined,
  };
}

export async function listSeminars(): Promise<Seminar[]> {
  const { data, error } = await publicDb().from("adsf_seminars").select(PUBLIC_COLS).order("start_date", { ascending: false });
  if (error) console.error("listSeminars", error);
  return ((data ?? []) as Row[]).map((r) => toSeminar(r));
}

export async function getSeminarBySlug(slug: string): Promise<Seminar | null> {
  const { data } = await publicDb().from("adsf_seminars").select(PUBLIC_COLS).eq("slug", slug).maybeSingle();
  return data ? toSeminar(data as Row) : null;
}

/** The seminar to feature: the nearest open one, else the most recent. */
export async function currentSeminar(): Promise<Seminar | null> {
  const all = await listSeminars();
  const open = all.filter((s) => s.registrationOpen).sort((a, b) => a.startDate.localeCompare(b.startDate));
  return open[0] ?? all[0] ?? null;
}

export type PublicParticipant = { group_id: string; kind: string; studio: string; p1: string; p2: string | null; created_at: string };

/** Registered participants for the public list (names, studio, group only). */
export async function getPublicParticipants(slug: string, key: string): Promise<PublicParticipant[] | null> {
  const db = publicDb();
  const { data: ok } = await db.rpc("adsf_participants_key_ok", { p_seminar: slug, p_key: key });
  if (ok !== true) return null; // wrong link
  const { data, error } = await db.rpc("adsf_public_participants", { p_seminar: slug, p_key: key });
  if (error) console.error("getPublicParticipants", error);
  return (data ?? []) as PublicParticipant[];
}
