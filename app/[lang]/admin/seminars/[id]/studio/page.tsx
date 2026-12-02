import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { seminarDates } from "@/content/seminars";
import { statusLabels, studioReport, type RegRow } from "@/lib/admin/studioReport";
import { tr } from "@/lib/i18n";
import { toSeminar } from "@/lib/seminars";
import { AdminBar, NoAccess, requireAdmin } from "../../../AdminShell";
import PrintButton from "./PrintButton";

export const metadata: Metadata = { title: "სტუდიის სია", robots: { index: false } };

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ name?: string }> };

export default async function StudioSheet({ params, searchParams }: Props) {
  const { supabase, user, isAdmin } = await requireAdmin();
  if (!isAdmin) return <NoAccess email={user?.email} />;
  const { id } = await params;
  const { name } = await searchParams;
  const { data: semRow } = await supabase.from("adsf_seminars").select("*").eq("id", id).maybeSingle();
  if (!semRow || !name) notFound();
  const sem = toSeminar(semRow, true);
  const { data } = await supabase.from("adsf_seminar_registrations").select("*").eq("seminar", sem.slug).eq("studio", name).order("created_at");
  const rep = studioReport(sem, name, (data ?? []) as RegRow[]);
  const csvHref = `/admin/export?seminar=${encodeURIComponent(sem.slug)}&studio=${encodeURIComponent(name)}&format=studio`;

  let n = 0;
  return (
    <>
      <AdminBar
        email={user?.email}
        crumbs={[{ href: `/admin/seminars/${id}`, label: tr(sem.title, "ka") }, { label: name }]}
      />
      <section className="section admin sheet">
        <div className="wrap">
          <div className="head">
            <div>
              <div className="label">{tr(sem.title, "ka")} · {seminarDates(sem, "ka")}</div>
              <h2>{name}</h2>
            </div>
            <div className="admin-actions no-print">
              <PrintButton />
              <a className="btn btn-light" href={csvHref}>Excel (CSV)</a>
            </div>
          </div>

          {rep.groups.length === 0 ? (
            <p className="empty">ამ სტუდიიდან რეგისტრაციები არ არის.</p>
          ) : (
            rep.groups.map((g) => (
              <div key={g.id} className="sheet-group">
                <div className="sheet-group-head">
                  <b>{g.label}</b>
                  <span>{g.sessions}</span>
                  <em>{g.people.length} მონაწილე</em>
                </div>
                <div className="table-wrap">
                  <table className="table">
                    <thead>
                      <tr><th>#</th><th>სახელი, გვარი</th><th>დაბ. წელი</th><th>პარტნიორი</th><th className="num">თანხა</th><th>სტატუსი</th></tr>
                    </thead>
                    <tbody>
                      {g.people.map((p, i) => (
                        <tr key={i} className={`st-${p.status}`}>
                          <td>{++n}</td>
                          <td><b>{p.name}</b></td>
                          <td>{p.birthYear ?? "—"}</td>
                          <td>{p.partner || "—"}</td>
                          <td className="num">{p.fee} ₾</td>
                          <td>{statusLabels[p.status] ?? p.status}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))
          )}

          <div className="sheet-total">
            <div><span>მონაწილეები</span><b>{rep.people}</b></div>
            <div className="big"><span>სულ მოსატანი</span><b>{rep.due} ₾</b></div>
            <div><span>გადახდილი</span><b>{rep.paid} ₾</b></div>
            <div><span>დარჩენილი</span><b>{rep.left} ₾</b></div>
          </div>
        </div>
      </section>
    </>
  );
}
