import type { Metadata } from "next";
import Link from "next/link";
import { participants, seminarDates } from "@/content/seminars";
import { tr } from "@/lib/i18n";
import { toSeminar } from "@/lib/seminars";
import { AdminBar, NoAccess, requireAdmin } from "./AdminShell";

export const metadata: Metadata = { title: "ადმინი", robots: { index: false } };

export default async function AdminHome() {
  const { supabase, user, isAdmin } = await requireAdmin();
  if (!isAdmin) return <NoAccess email={user?.email} />;

  const [{ data: semRows }, { data: regRows }] = await Promise.all([
    supabase.from("adsf_seminars").select("*").order("start_date", { ascending: false }),
    supabase.from("adsf_seminar_registrations").select("seminar, kind, status"),
  ]);
  const seminars = (semRows ?? []).map((r) => toSeminar(r));
  const regs = regRows ?? [];

  return (
    <>
      <AdminBar email={user?.email} />
      <section className="section admin">
        <div className="wrap">
          <div className="head">
            <div>
              <div className="label">ადმინისტრირება</div>
              <h2>სემინარები</h2>
            </div>
            <Link href="/admin/seminars/new" className="btn">+ ახალი სემინარი</Link>
          </div>

          {seminars.length === 0 ? (
            <p className="empty">სემინარები ჯერ არ არის. შექმენით პირველი.</p>
          ) : (
            <div className="sem-cards">
              {seminars.map((s) => {
                const rs = regs.filter((r) => r.seminar === s.slug && r.status !== "cancelled");
                const people = rs.reduce((n, r) => n + participants(r.kind), 0);
                const paid = rs.filter((r) => r.status === "paid").reduce((n, r) => n + participants(r.kind), 0);
                return (
                  <Link key={s.id} href={`/admin/seminars/${s.id}`} className="sem-card">
                    <div className="sem-card-top">
                      <span className={`badge ${s.registrationOpen ? "on" : ""}`}>
                        {s.registrationOpen ? "რეგისტრაცია ღიაა" : "რეგისტრაცია დახურულია"}
                      </span>
                      <span className="sem-card-date">{seminarDates(s, "ka")}</span>
                    </div>
                    <h3>{tr(s.title, "ka")}</h3>
                    <div className="sem-card-stats">
                      <div><b>{rs.length}</b><small>რეგისტრაცია</small></div>
                      <div><b>{people}</b><small>მონაწილე</small></div>
                      <div><b>{people * s.feePerPerson} ₾</b><small>მოსატანი</small></div>
                      <div><b>{paid * s.feePerPerson} ₾</b><small>გადახდილი</small></div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
