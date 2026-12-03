import { groupLabel, kindLabels, participants } from "@/content/seminars";
import { statusLabels, studioReport, studioTimeline, type RegRow } from "@/lib/admin/studioReport";
import { toSeminar } from "@/lib/seminars";
import { getAdmin } from "@/lib/supabase/server";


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
  const safe = (v: string) => v.replace(/[^\w-]/g, "_");
  const csv = (lines: string[], name: string) =>
    new Response("\uFEFF" + lines.join("\r\n"), {
      headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${name}.csv"` },
    });

  // Hour-by-hour schedule: per studio (or every studio, one block each).
  if (url.searchParams.get("format") === "schedule") {
    const all = (data ?? []) as RegRow[];
    const list = studio ? [studio] : sem.studios.filter((st) => all.some((r) => r.studio === st && r.status !== "cancelled"));
    const lines: string[] = [];
    for (const st of list) {
      lines.push([`${sem.title.ka} — ${st}`].map(cell).join(","));
      lines.push(["დრო", "ჯგუფი", "მწვრთნელი", "სახელი, გვარი", "დაბ. წელი", "პარტნიორი", "შენიშვნა"].map(cell).join(","));
      for (const x of studioTimeline(sem, st, all)) {
        if (x.type === "break") {
          lines.push([x.time, "დასვენება"].map(cell).join(","));
          continue;
        }
        const note = x.other.length ? `ასევე ${x.other.join(", ")}` : "";
        for (const p of x.people) lines.push([x.time, x.label, x.coach, p.name, p.birthYear, p.partner, note].map(cell).join(","));
      }
      lines.push("");
    }
    return csv(lines, studio ? `${safe(sem.slug)}-${safe(studio)}-ganrigi` : `${safe(sem.slug)}-ganrigi`);
  }

  // Per-studio report: one row per person, grouped by group, with totals.
  if (url.searchParams.get("format") === "studio" && studio) {
    const rep = studioReport(sem, studio, (data ?? []) as RegRow[]);
    const lines = [
      [`${sem.title.ka} — ${studio}`].map(cell).join(","),
      "",
      ["#", "სახელი, გვარი", "დაბ. წელი", "პარტნიორი", "ჯგუფი", "დრო / მწვრთნელი", "თანხა (₾)", "სტატუსი", "ტელეფონი", "ელ-ფოსტა"].map(cell).join(","),
    ];
    let n = 0;
    for (const g of rep.groups) {
      for (const p of g.people) {
        n++;
        lines.push([n, p.name, p.birthYear, p.partner, g.label, g.sessions, p.fee, statusLabels[p.status] ?? p.status, p.phone, p.email].map(cell).join(","));
      }
    }
    lines.push("");
    for (const g of rep.groups) lines.push([`${g.label} (${g.sessions})`, `${g.people.length} მონაწილე`].map(cell).join(","));
    lines.push("");
    lines.push(["მონაწილეები სულ", rep.people].map(cell).join(","));
    lines.push(["მოსატანი სულ (₾)", rep.due].map(cell).join(","));
    lines.push(["გადახდილი (₾)", rep.paid].map(cell).join(","));
    lines.push(["დარჩენილი (₾)", rep.left].map(cell).join(","));
    return csv(lines, `${safe(sem.slug)}-${safe(studio)}`);
  }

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
