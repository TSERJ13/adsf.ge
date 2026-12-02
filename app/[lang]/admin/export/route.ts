import { groupLabel, kindLabels, participants } from "@/content/seminars";
import { toSeminar } from "@/lib/seminars";
import { getAdmin } from "@/lib/supabase/server";

const statusLabels: Record<string, string> = { new: "გადასახდელი", paid: "გადახდილი", cancelled: "გაუქმებული" };

const cell = (v: unknown) => {
  let s = v == null ? "" : String(v);
  if (/^[=+\-@]/.test(s)) s = "'" + s; // block spreadsheet formula injection
  return `"${s.replace(/"/g, '""')}"`;
};

export async function GET(request: Request) {
  const { supabase, isAdmin } = await getAdmin();
  if (!isAdmin) return new Response("Forbidden", { status: 403 });

  const url = new URL(request.url);
  const { data: semRow } = await supabase.from("adsf_seminars").select("*").eq("slug", url.searchParams.get("seminar") ?? "").maybeSingle();
  if (!semRow) return new Response("Seminar not found", { status: 404 });
  const sem = toSeminar(semRow);
  let query = supabase.from("adsf_seminar_registrations").select("*").eq("seminar", sem.slug).order("studio").order("group_id").order("created_at");
  const studio = url.searchParams.get("studio");
  const group = url.searchParams.get("group");
  const s = url.searchParams.get("s");
  if (studio) query = query.eq("studio", studio);
  if (group) query = query.eq("group_id", group);
  if (s) query = query.eq("status", s);
  const { data, error } = await query;
  if (error) return new Response(error.message, { status: 500 });

  const head = ["თარიღი", "სტუდია", "ჯგუფი", "ფორმატი", "სახელი", "გვარი", "დაბ. წელი", "პარტნიორის სახელი", "პარტნიორის გვარი", "პარტნიორის დაბ. წელი", "ელ-ფოსტა", "ტელეფონი", "თანხა", "სტატუსი"];
  const lines = [head.map(cell).join(",")];
  for (const r of data ?? []) {
    lines.push(
      [
        String(r.created_at).slice(0, 16).replace("T", " "),
        r.studio,
        groupLabel(sem, r.group_id),
        kindLabels.ka[r.kind] ?? r.kind,
        r.p1_first, r.p1_last, r.p1_birth_year,
        r.p2_first, r.p2_last, r.p2_birth_year,
        r.email, r.phone,
        participants(r.kind) * sem.feePerPerson,
        statusLabels[r.status] ?? r.status,
      ].map(cell).join(","),
    );
  }
  return new Response("﻿" + lines.join("\r\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="seminar-${sem.slug}${studio ? "-" + studio.replace(/[^\w-]/g, "_") : ""}.csv"`,
    },
  });
}
