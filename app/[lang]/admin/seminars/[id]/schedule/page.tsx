import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { seminarDates } from "@/content/seminars";
import { studioTimeline, type RegRow } from "@/lib/admin/studioReport";
import { tr } from "@/lib/i18n";
import { toSeminar } from "@/lib/seminars";
import { AdminBar, NoAccess, requireAdmin } from "../../../AdminShell";
import PrintButton from "../studio/PrintButton";
import PrintOne from "./PrintOne";

export const metadata: Metadata = { title: "საათობრივი განრიგი", robots: { index: false } };

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ name?: string; empty?: string }> };

/** Hour-by-hour sheet per studio: who comes at which time. One studio, or all (one page each when printed). */
export default async function StudioSchedule({ params, searchParams }: Props) {
  const { supabase, user, isAdmin } = await requireAdmin();
  if (!isAdmin) return <NoAccess email={user?.email} />;
  const { id } = await params;
  const { name, empty } = await searchParams;
  const showEmpty = empty === "1";
  const { data: semRow } = await supabase.from("adsf_seminars").select("*").eq("id", id).maybeSingle();
  if (!semRow) notFound();
  const sem = toSeminar(semRow, true);
  const { data } = await supabase.from("adsf_seminar_registrations").select("*").eq("seminar", sem.slug).order("created_at");
  const rows = (data ?? []) as RegRow[];
  const active = rows.filter((r) => r.status !== "cancelled");
  const studios = name ? [name] : sem.studios.filter((s) => active.some((r) => r.studio === s));
  const self = (q: Record<string, string | undefined>) => {
    const p = new URLSearchParams();
    const v = { name, empty, ...q };
    for (const [k, val] of Object.entries(v)) if (val) p.set(k, val);
    return `/admin/seminars/${id}/schedule${p.size ? `?${p}` : ""}`;
  };

  return (
    <>
      <AdminBar
        email={user?.email}
        crumbs={[{ href: `/admin/seminars/${id}`, label: tr(sem.title, "ka") }, { label: name ? `${name} — განრიგი` : "საათობრივი განრიგი" }]}
      />
      <section className="section admin sheet sched">
        <div className="wrap">
          <div className="head no-print">
            <div>
              <div className="label">{tr(sem.title, "ka")} · {seminarDates(sem, "ka")}</div>
              <h2>საათობრივი განრიგი{name ? ` — ${name}` : ""}</h2>
            </div>
            <div className="admin-actions">
              <PrintButton />
              <a className="btn btn-light" href={`/admin/export?seminar=${encodeURIComponent(sem.slug)}&format=schedule${name ? `&studio=${encodeURIComponent(name)}` : ""}`}>
                Excel
              </a>
            </div>
          </div>
          <div className="filters no-print">
            <Link href={self({ name: undefined })} className={!name ? "on" : ""}>ყველა სტუდია</Link>
            {sem.studios.map((s) => (
              <Link key={s} href={self({ name: s })} className={name === s ? "on" : ""}>{s}</Link>
            ))}
          </div>
          <div className="filters no-print" style={{ marginBottom: 28 }}>
            <Link href={self({ empty: showEmpty ? undefined : "1" })} className={showEmpty ? "on" : ""}>
              {showEmpty ? "✓ " : ""}ცარიელი გაკვეთილების ჩვენება
            </Link>
          </div>

          {studios.length === 0 && <p className="empty">რეგისტრაციები ჯერ არ არის.</p>}

          {studios.map((st) => {
            const slots = studioTimeline(sem, st, rows);
            const people = active.filter((r) => r.studio === st).reduce((n, r) => n + (r.kind === "couple" ? 2 : 1), 0);
            const lessons = slots.filter((x) => x.type === "lesson" && (showEmpty || x.people.length > 0));
            return (
              <article key={st} id={`sched-${sem.studios.indexOf(st)}`} className="sched-page">
                <header className="sched-head">
                  <div>
                    <div className="label">{tr(sem.title, "ka")} · {seminarDates(sem, "ka")}</div>
                    <h3>{st}</h3>
                  </div>
                  <div className="sched-side">
                    <div className="sched-sum">
                      <b>{people}</b> მონაწილე
                      {lessons[0]?.type === "lesson" && <> · პირველი გაკვეთილი <b>{lessons[0].time}</b></>}
                    </div>
                    <div className="sched-dl no-print">
                      <PrintOne target={`sched-${sem.studios.indexOf(st)}`} title={`${st} — განრიგი — ${tr(sem.title, "ka")}`} />
                      <a
                        className="btn btn-light btn-sm"
                        href={`/admin/export?seminar=${encodeURIComponent(sem.slug)}&studio=${encodeURIComponent(st)}&format=schedule`}
                      >
                        Excel
                      </a>
                    </div>
                  </div>
                </header>
                <table className="table sched-table">
                  <thead>
                    <tr><th style={{ width: 86 }}>დრო</th><th style={{ width: "34%" }}>ჯგუფი / მწვრთნელი</th><th>მონაწილეები</th></tr>
                  </thead>
                  <tbody>
                    {slots.map((x, i) =>
                      x.type === "break" ? (
                        <tr key={i} className="sched-break"><td>{x.time}</td><td colSpan={2}>დასვენება</td></tr>
                      ) : !showEmpty && x.people.length === 0 ? null : (
                        <tr key={i}>
                          <td className="sched-time">{x.time}</td>
                          <td>
                            <b>{x.label}</b>
                            <div className="muted">{x.coach}{x.other.length > 0 && ` · ასევე ${x.other.join(", ")}`}</div>
                          </td>
                          <td>
                            {x.people.length === 0 ? (
                              <span className="muted">—</span>
                            ) : (
                              <ol className="sched-people">
                                {x.people.map((p, j) => (
                                  <li key={j}>
                                    {p.name}
                                    {p.birthYear && <span className="muted"> ({p.birthYear})</span>}
                                    {p.partner && <span className="muted"> · წყვილი: {p.partner}</span>}
                                  </li>
                                ))}
                              </ol>
                            )}
                          </td>
                        </tr>
                      ),
                    )}
                  </tbody>
                </table>
              </article>
            );
          })}
        </div>
      </section>
    </>
  );
}
