import { getCompetition } from "@/content/competitions";
import { statusLabels } from "@/content/registration";
import { getAdmin } from "@/lib/supabase/server";

const cols = [
  ["created_at", "თარიღი"],
  ["competition_slug", "შეჯიბრება"],
  ["partner1_name", "სპორტსმენი"],
  ["partner1_birth", "დაბ. თარიღი"],
  ["partner2_name", "პარტნიორი"],
  ["partner2_birth", "პარტნიორის დაბ. თარიღი"],
  ["club", "კლუბი"],
  ["coach", "მწვრთნელი"],
  ["age_category", "კატეგორია"],
  ["discipline", "დისციპლინა"],
  ["phone", "ტელეფონი"],
  ["email", "ელ-ფოსტა"],
  ["note", "შენიშვნა"],
  ["status", "სტატუსი"],
] as const;

const cell = (v: unknown) => {
  let s = v == null ? "" : String(v);
  if (/^[=+\-@]/.test(s)) s = "'" + s; // block spreadsheet formula injection
  return `"${s.replace(/"/g, '""')}"`;
};

export async function GET(request: Request) {
  const { supabase, isAdmin } = await getAdmin();
  if (!isAdmin) return new Response("Forbidden", { status: 403 });

  const url = new URL(request.url);
  const c = url.searchParams.get("c");
  const s = url.searchParams.get("s");
  let query = supabase.from("adsf_registrations").select("*").order("created_at");
  if (c) query = query.eq("competition_slug", c);
  if (s) query = query.eq("status", s);
  const { data, error } = await query;
  if (error) return new Response(error.message, { status: 500 });

  const lines = [cols.map(([, h]) => cell(h)).join(",")];
  for (const r of data ?? []) {
    lines.push(
      cols
        .map(([k]) => {
          const v = (r as Record<string, unknown>)[k];
          if (k === "competition_slug") return cell(getCompetition(String(v))?.title ?? v);
          if (k === "status") return cell(statusLabels[String(v)] ?? v);
          if (k === "created_at") return cell(String(v).slice(0, 16).replace("T", " "));
          return cell(v);
        })
        .join(","),
    );
  }
  const name = `registrations${c ? "-" + c : ""}.csv`;
  return new Response("﻿" + lines.join("\r\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${name}"`,
    },
  });
}
