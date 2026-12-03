"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { breakLabel, coachColors, kindLabels, seminarDates, type Seminar } from "@/content/seminars";
import { getDict } from "@/lib/dict";
import { href, tr, type Lang } from "@/lib/i18n";
import type { PublicParticipant } from "@/lib/seminars";

type Slot =
  | { type: "lesson"; time: string; coach: string; group: Seminar["groups"][number]; other: string[] }
  | { type: "break"; time: string };

/** Participants laid out like the timetable: each lesson, then who attends it. */
export default function ParticipantsView({
  seminar: s,
  rows,
  lang,
  studio: initialStudio,
}: {
  seminar: Seminar;
  rows: PublicParticipant[];
  lang: Lang;
  studio?: string;
  basePath?: string;
}) {
  const t = getDict(lang);
  const { cls } = coachColors(s.groups);
  const [studio, setStudio] = useState(initialStudio ?? "");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<Set<string>>(new Set());
  const toggle = (k: string) =>
    setOpen((o) => {
      const n = new Set(o);
      if (n.has(k)) n.delete(k);
      else n.add(k);
      return n;
    });

  const count = (list: PublicParticipant[]) => list.reduce((n, r) => n + (r.p2 ? 2 : 1), 0);
  const studios = s.studios.filter((st) => rows.some((r) => r.studio === st));
  const needle = q.trim().toLowerCase();
  const shown = rows.filter(
    (r) =>
      (!studio || r.studio === studio) &&
      (!needle || `${r.p1} ${r.p2 ?? ""}`.toLowerCase().includes(needle)),
  );

  const slots = useMemo<Slot[]>(() => {
    const list: Slot[] = [];
    for (const g of s.groups) {
      for (const x of g.sessions) {
        list.push({ type: "lesson", time: x.time, coach: x.coach, group: g, other: g.sessions.filter((y) => y.time !== x.time).map((y) => y.time) });
      }
    }
    for (const b of s.breaks) list.push({ type: "break", time: b });
    return list.sort((a, b) => a.time.localeCompare(b.time));
  }, [s]);

  const mark = (name: string) => {
    if (!needle) return name;
    const i = name.toLowerCase().indexOf(needle);
    if (i < 0) return name;
    return (
      <>
        {name.slice(0, i)}
        <mark>{name.slice(i, i + needle.length)}</mark>
        {name.slice(i + needle.length)}
      </>
    );
  };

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
              <div className="ptools">
                <input
                  className="psearch"
                  type="search"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder={t.searchName}
                  aria-label={t.searchName}
                />
                <div className="filters pfilters">
                  <button
                    type="button"
                    className="ptoggle-all"
                    onClick={() => {
                      const keys = slots.filter((x) => x.type === "lesson").map((x) => x.time + (x.type === "lesson" ? x.group.id : ""));
                      setOpen(open.size >= keys.length ? new Set() : new Set(keys));
                    }}
                  >
                    {open.size > 0 ? t.closeAll : t.openAll}
                  </button>
                  <button type="button" onClick={() => setStudio("")} className={!studio ? "on" : ""}>
                    {t.allStudios} <span>{count(rows)}</span>
                  </button>
                  {studios.map((st) => (
                    <button type="button" key={st} onClick={() => setStudio(st)} className={studio === st ? "on" : ""}>
                      {st} <span>{count(rows.filter((r) => r.studio === st))}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="ptimeline">
                {slots.map((sl) => {
                  if (sl.type === "break") {
                    return (
                      <div key={"b" + sl.time} className="pbreak">
                        <span>{sl.time}</span>
                        {tr(breakLabel, lang)}
                      </div>
                    );
                  }
                  const list = shown.filter((r) => r.group_id === sl.group.id);
                  if ((needle || studio) && list.length === 0) return null;
                  const key = sl.time + sl.group.id;
                  // While searching, matching lessons open by themselves.
                  const isOpen = open.has(key) || !!needle;
                  return (
                    <div key={key} className={`pslot${isOpen ? " open" : ""}`}>
                      <button type="button" className="pslot-top" aria-expanded={isOpen} onClick={() => toggle(key)}>
                        <span className={`pslot-time ${cls(sl.coach)}`}>
                          <b>{sl.time}</b>
                          <i>{sl.coach}</i>
                        </span>
                        <span className="pslot-head">
                          <b>{tr(sl.group.label, lang)}</b>
                          {sl.other.length > 0 && <span className="pslot-note">{t.alsoAt(sl.other.join(", "))}</span>}
                        </span>
                        <em className="pslot-count">{count(list)}</em>
                        <svg className="pslot-chev" width="14" height="9" viewBox="0 0 12 8" aria-hidden><path d="M1 1.5 6 6.5l5-5" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
                      </button>
                      {isOpen && list.length > 0 && (
                        <ol>
                          {list.map((r, i) => (
                            <li key={i}>
                              <span className="pname">
                                {mark(r.p1)}
                                {r.p2 && <> <i>&amp;</i> {mark(r.p2)}</>}
                              </span>
                              <span className="pstudio">{r.studio}</span>
                              {sl.group.kind === "both" && <span className="pkind">{kindLabels[lang][r.kind]}</span>}
                            </li>
                          ))}
                        </ol>
                      )}
                    </div>
                  );
                })}
                {(needle || studio) && shown.length === 0 && <p className="empty">{t.notFoundName}</p>}
              </div>
            </>
          )}
        </div>
      </section>
    </>
  );
}
