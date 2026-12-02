"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { groupSessions, type Seminar } from "@/content/seminars";
import { getDict } from "@/lib/dict";
import { tr, type Lang } from "@/lib/i18n";
import Select from "@/components/Select";
import { submitSeminar, type SeminarFormState } from "./actions";

// A colour per coach so the timetable reads at a glance.
const coachClass = (coach: string) => (coach.includes("&") ? "c-both" : coach === "Elena" ? "c-elena" : "c-oto");

export default function SeminarRegistration({ seminar, lang }: { seminar: Seminar; lang: Lang }) {
  const t = getDict(lang);
  const [state, action, pending] = useActionState<SeminarFormState, FormData>(submitSeminar, null);
  const [groupId, setGroupId] = useState("");
  const [studio, setStudio] = useState("");
  const [choice, setChoice] = useState<"solo" | "couple">("solo");
  const [ttOpen, setTtOpen] = useState(false);
  const ttRef = useRef<HTMLDivElement>(null);

  // The timetable floats over the page; close it on outside click or Esc.
  useEffect(() => {
    if (!ttOpen) return;
    const onClick = (e: MouseEvent) => {
      if (!ttRef.current?.contains(e.target as Node)) setTtOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setTtOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [ttOpen]);

  const group = seminar.groups.find((g) => g.id === groupId);
  const kind = !group ? null : group.kind === "both" ? choice : group.kind;
  const isTeacher = kind === "teacher";

  type Row = { time: string; label: string; coach?: string; groupId?: string };
  const rows: Row[] = [
    ...seminar.groups.flatMap((g) => g.sessions.map((x) => ({ time: x.time, label: tr(g.label, lang), coach: x.coach, groupId: g.id }))),
    ...seminar.breaks.map((b) => ({ time: b.time, label: tr(b.label, lang) })),
  ].sort((a, b) => a.time.localeCompare(b.time));
  const coaches = Array.from(new Set(seminar.groups.flatMap((g) => g.sessions.map((s) => s.coach)))).filter((c) => !c.includes("&"));

  const pick = (id: string) => {
    setGroupId(id);
    setTtOpen(false);
  };

  const timetable = (
    <div ref={ttRef} className={`tt-box${ttOpen ? " open" : ""}`}>
      <button type="button" className="tt-toggle" onClick={() => setTtOpen((v) => !v)} aria-expanded={ttOpen}>
        <span>
          {t.timetable} <small>{tr(seminar.dates, lang)}</small>
        </span>
        <i aria-hidden>{ttOpen ? "–" : "+"}</i>
      </button>
      {ttOpen && <div className="tt-backdrop" onClick={() => setTtOpen(false)} />}
      {ttOpen && (
        <div className="tt" role="dialog" aria-label={t.timetable}>
          <div className="tt-sheet-head">
            <span>
              {t.timetable} <small>{tr(seminar.dates, lang)}</small>
            </span>
            <button type="button" onClick={() => setTtOpen(false)} aria-label="✕">✕</button>
          </div>
          <div className="tt-legend">
            {coaches.map((c) => (
              <span key={c} className={coachClass(c)}><b />{c}</span>
            ))}
            <em>{t.tapToChoose}</em>
          </div>
          <ol className="tt-line">
            {rows.map((r) =>
              r.groupId ? (
                <li key={r.time} className={`${coachClass(r.coach!)}${r.groupId === groupId ? " sel" : ""}`}>
                  <button type="button" onClick={() => pick(r.groupId!)}>
                    <span className="tt-time">{r.time}</span>
                    <span className="tt-dot" />
                    <span className="tt-body">
                      <span className="tt-label">{r.label}</span>
                      <span className="tt-coach">{r.coach}</span>
                    </span>
                    {r.groupId === groupId && <span className="tt-sel">✓ {t.selected}</span>}
                  </button>
                </li>
              ) : (
                <li key={r.time} className="brk">
                  <span className="tt-time">{r.time}</span>
                  <span className="tt-dot" />
                  <span className="tt-label">{r.label}</span>
                </li>
              ),
            )}
          </ol>
          <p className="tt-note">{tr(seminar.teacherNote, lang)}</p>
        </div>
      )}
    </div>
  );

  if (state?.ok) {
    return (
      <div className="sem-grid">
        <aside className="sem-side">{timetable}</aside>
        <div className="notice ok">
          <b>{t.registered}</b>
          {state.summary && <div style={{ marginTop: 6 }}>{state.summary}</div>}
          <div style={{ marginTop: 6 }}>{t.confirmSent}</div>
          <button className="link as-button" style={{ marginTop: 14 }} onClick={() => window.location.reload()}>
            {t.registerAnother}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="sem-grid">
      <aside className="sem-side">{timetable}</aside>
      <form action={action} className="form" id="reg-form">
        <input type="hidden" name="seminar" value={seminar.slug} />
        <input type="hidden" name="lang" value={lang} />
        <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hp" aria-hidden />

        <fieldset>
          <legend>{t.stepStudioGroup}</legend>
          <div className="field">
            <span className="field-label">{t.studio}</span>
            <Select
              name="studio"
              value={studio}
              onChange={setStudio}
              placeholder={t.chooseStudio}
              options={seminar.studios.map((x) => ({ value: x, label: x }))}
            />
          </div>
          <div className="field">
            <span className="field-label">{t.group}</span>
            <Select
              name="group"
              value={groupId}
              onChange={setGroupId}
              placeholder={t.chooseGroup}
              options={seminar.groups.map((g) => ({
                value: g.id,
                label: tr(g.label, lang),
                sub: (
                  <span className="sel-sessions">
                    {g.sessions.map((x) => (
                      <span key={x.time} className={coachClass(x.coach)}><b />{x.time} · {x.coach}</span>
                    ))}
                  </span>
                ),
              }))}
            />
          </div>
          {group && group.sessions.length > 1 && (
            <p className="full small-note" style={{ margin: 0 }}>{t.twoSessions(groupSessions(group))}</p>
          )}
          {group?.kind === "both" && (
            <div className="full choice">
              <span>{t.format}</span>
              <label className="radio"><input type="radio" name="kind" value="solo" checked={choice === "solo"} onChange={() => setChoice("solo")} /> {t.solo}</label>
              <label className="radio"><input type="radio" name="kind" value="couple" checked={choice === "couple"} onChange={() => setChoice("couple")} /> {t.couple}</label>
            </div>
          )}
        </fieldset>

        {kind && (
          <fieldset className="three">
            <legend>2. {kind === "couple" ? t.couple : isTeacher ? t.teacher : t.participant}</legend>
            <label>{t.firstName}<input name="p1_first" required maxLength={80} /></label>
            <label>{t.lastName}<input name="p1_last" required maxLength={80} /></label>
            {!isTeacher && (
              <label>{t.birthYear}<input name="p1_birth_year" required inputMode="numeric" pattern="\d{4}" placeholder={t.yearPh} maxLength={4} /></label>
            )}
            {kind === "couple" && (
              <>
                <label>{t.partnerFirst}<input name="p2_first" required maxLength={80} /></label>
                <label>{t.partnerLast}<input name="p2_last" required maxLength={80} /></label>
                <label>{t.birthYear}<input name="p2_birth_year" required inputMode="numeric" pattern="\d{4}" placeholder={t.yearPh} maxLength={4} /></label>
              </>
            )}
          </fieldset>
        )}

        {kind && (
          <fieldset>
            <legend>{t.contactStep}</legend>
            <label>{t.email} <small>{t.emailHint}</small><input name="email" type="email" required maxLength={200} /></label>
            <label>{t.phone} <small>{t.optional}</small><input name="phone" type="tel" maxLength={40} /></label>
          </fieldset>
        )}

        {kind && (
          <p className="fee">
            {t.fee.charAt(0).toUpperCase() + t.fee.slice(1)}: <b>{(kind === "couple" ? 2 : 1) * seminar.feePerPerson} ₾</b>
            {kind === "couple" && <span> ({seminar.feePerPerson} ₾ × 2)</span>}
          </p>
        )}

        {state?.error && <div className="notice err">{state.error}</div>}
        <button className="btn btn-red" disabled={pending || !kind}>{pending ? t.sending : t.register}</button>
      </form>
    </div>
  );
}
