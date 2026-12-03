import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { groupLabel, kindLabels, participants } from "@/content/seminars";
import type { RegRow } from "@/lib/admin/studioReport";
import { tr } from "@/lib/i18n";
import { toSeminar } from "@/lib/seminars";
import { AdminBar, NoAccess, requireAdmin } from "../../../AdminShell";
import Checklist, { type PayRow } from "./Checklist";

export const metadata: Metadata = { title: "გადახდები", robots: { index: false } };

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ studio?: string }> };

export default async function Payments({ params, searchParams }: Props) {
  const { supabase, user, isAdmin } = await requireAdmin();
  if (!isAdmin) return <NoAccess email={user?.email} />;
  const { id } = await params;
  const { studio } = await searchParams;
  const { data: semRow } = await supabase.from("adsf_seminars").select("*").eq("id", id).maybeSingle();
  if (!semRow) notFound();
  const sem = toSeminar(semRow, true);
  const { data } = await supabase.from("adsf_seminar_registrations").select("*").eq("seminar", sem.slug).neq("status", "cancelled").order("p1_last");
  const all = (data ?? []) as RegRow[];
  const price = sem.feePerPerson;

  const summary = sem.studios.map((name) => {
    const rs = all.filter((r) => r.studio === name);
    const due = rs.reduce((n, r) => n + participants(r.kind) * price, 0);
    const paid = rs.filter((r) => r.status === "paid").reduce((n, r) => n + participants(r.kind) * price, 0);
    return { name, due, paid, count: rs.length };
  });

  const rows: PayRow[] = all
    .filter((r) => r.studio === studio)
    .map((r) => ({
      id: r.id,
      names: r.p2_first ? `${r.p1_first} ${r.p1_last} & ${r.p2_first} ${r.p2_last}` : `${r.p1_first} ${r.p1_last}`,
      sub: [kindLabels.ka[r.kind], r.p1_birth_year ? `${r.p1_birth_year}` : ""].filter(Boolean).join(" · "),
      group: groupLabel(sem, r.group_id),
      amount: participants(r.kind) * price,
      paid: r.status === "paid",
    }));

  return (
    <>
      <AdminBar email={user?.email} crumbs={[{ href: `/admin/seminars/${id}`, label: tr(sem.title, "ka") }, { label: "გადახდები" }]} />
      <section className="section admin">
        <div className="wrap">
          <div className="head">
            <div>
              <div className="label">გადახდების აღრიცხვა</div>
              <h2>{studio ?? "აირჩიეთ სტუდია"}</h2>
            </div>
          </div>

          <div className="studio-picks">
            {summary.map((s) => (
              <Link
                key={s.name}
                href={`/admin/seminars/${id}/payments?studio=${encodeURIComponent(s.name)}`}
                className={`studio-pick${studio === s.name ? " on" : ""}${s.due > 0 && s.paid >= s.due ? " done" : ""}`}
              >
                <b>{s.name}</b>
                <small>{s.count ? `${s.paid} / ${s.due} ₾` : "რეგისტრაცია არ არის"}</small>
                <i><span style={{ width: `${s.due ? (s.paid / s.due) * 100 : 0}%` }} /></i>
              </Link>
            ))}
          </div>

          {studio &&
            (rows.length === 0 ? (
              <p className="empty">ამ სტუდიიდან რეგისტრაციები არ არის.</p>
            ) : (
              <Checklist key={studio} rows={rows} />
            ))}
        </div>
      </section>
    </>
  );
}
