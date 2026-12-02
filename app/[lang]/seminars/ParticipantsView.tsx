import Link from "next/link";
import { coachColors, kindLabels, seminarDates, type Seminar } from "@/content/seminars";
import { getDict } from "@/lib/dict";
import { href, tr, type Lang } from "@/lib/i18n";
import type { PublicParticipant } from "@/lib/seminars";

export default function ParticipantsView({
  seminar: s,
  rows,
  lang,
  studio,
  basePath,
}: {
  seminar: Seminar;
  rows: PublicParticipant[];
  lang: Lang;
  studio?: string;
  basePath: string;
}) {
  const t = getDict(lang);
  const { cls } = coachColors(s.groups);
  const shown = studio ? rows.filter((r) => r.studio === studio) : rows;
  const count = (list: PublicParticipant[]) => list.reduce((n, r) => n + (r.p2 ? 2 : 1), 0);
  const first = (g: Seminar["groups"][number]) => g.sessions[0]?.time ?? "";
  const groups = [...s.groups].sort((a, b) => first(a).localeCompare(first(b)));
  const studios = s.studios.filter((st) => rows.some((r) => r.studio === st));
  const link = (st?: string) => href(lang, basePath) + (st ? `?studio=${encodeURIComponent(st)}` : "");

  return (
    <>
      <section className="sem-hero">
        <div className="wrap">
          <div className="label">{tr(s.title, lang)} · {seminarDates(s, lang)}</div>
          <h1>{t.participantsTitle}</h1>
          <div className="sem-facts">
            <div><small>{t.participant}</small><b>{count(rows)}</b></div>
            <div><small>{t.groups}</small><b>{s.groups.length}</b></div>
            <div><small>{t.studio}</small><b>{studios.length}</b></div>
          </div>
          {s.registrationOpen && (
            <Link href={href(lang, `/seminars/${s.slug}#register`)} className="btn btn-red hero-cta">
              {t.backToRegistration} →
            </Link>
          )}
        </div>
      </section>

      <section className="section sem">
        <div className="wrap">
          {rows.length === 0 ? (
            <p className="empty">{t.noParticipants}</p>
          ) : (
            <>
              <div className="filters pfilters">
                <Link href={link()} className={!studio ? "on" : ""}>{t.allStudios} <span>{count(rows)}</span></Link>
                {studios.map((st) => (
                  <Link key={st} href={link(st)} className={studio === st ? "on" : ""}>
                    {st} <span>{count(rows.filter((r) => r.studio === st))}</span>
                  </Link>
                ))}
              </div>

              <div className="plist">
                {groups.map((g) => {
                  const list = shown.filter((r) => r.group_id === g.id);
                  if (list.length === 0) return null;
                  return (
                    <div key={g.id} className="pgroup">
                      <div className="pgroup-head">
                        <div className="gcard-times">
                          {g.sessions.map((x) => (
                            <span key={x.time} className={cls(x.coach)}><b>{x.time}</b><i>{x.coach}</i></span>
                          ))}
                        </div>
                        <div className="pgroup-title">
                          <b>{tr(g.label, lang)}</b>
                          <em>{t.participantsCount(count(list))}</em>
                        </div>
                      </div>
                      <ol>
                        {list.map((r, i) => (
                          <li key={i}>
                            <span className="pname">
                              {r.p1}
                              {r.p2 && <> <i>&amp;</i> {r.p2}</>}
                            </span>
                            <span className="pstudio">{r.studio}</span>
                            {g.kind === "both" && <span className="pkind">{kindLabels[lang][r.kind]}</span>}
                          </li>
                        ))}
                      </ol>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </section>
    </>
  );
}
