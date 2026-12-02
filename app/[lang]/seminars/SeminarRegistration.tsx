"use client";

import { useActionState, useState } from "react";
import { breakLabel, coachColors, kindLabels, type Seminar } from "@/content/seminars";
import { getDict } from "@/lib/dict";
import { tr, type Lang } from "@/lib/i18n";
import { submitSeminar, type SeminarFormState } from "./actions";

export default function SeminarRegistration({ seminar, lang }: { seminar: Seminar; lang: Lang }) {
  const t = getDict(lang);
  const { cls: coachClass } = coachColors(seminar.groups);
  const [state, action, pending] = useActionState<SeminarFormState, FormData>(submitSeminar, null);
  const [groupId, setGroupId] = useState("");
  const [studio, setStudio] = useState("");
  const [choice, setChoice] = useState<"solo" | "couple">("solo");

  const group = seminar.groups.find((g) => g.id === groupId);
  const kind = !group ? null : group.kind === "both" ? choice : group.kind;
  const isTeacher = kind === "teacher";
  const people = kind === "couple" ? 2 : 1;
  const total = kind ? people * seminar.feePerPerson : 0;

  // Groups in time order, with breaks slotted in.
  const firstTime = (g: (typeof seminar.groups)[number]) => g.sessions[0]?.time ?? "";
  const ordered = [...seminar.groups].sort((a, b) => firstTime(a).localeCompare(firstTime(b)));
  const items: ({ type: "group"; g: (typeof seminar.groups)[number] } | { type: "break"; time: string })[] = [];
  const breaks = [...seminar.breaks].sort();
  for (const g of ordered) {
    while (breaks.length && breaks[0] <= firstTime(g)) items.push({ type: "break", time: breaks.shift()! });
    items.push({ type: "group", g });
  }
  for (const b of breaks) items.push({ type: "break", time: b });

  if (state?.ok) {
    return (
      <div className="reg-done">
        <div className="reg-done-icon">✓</div>
        <h3>{t.registered}</h3>
        {state.summary && <p>{state.summary}</p>}
        <p className="muted">{t.confirmSent}</p>
        <button className="btn btn-light" onClick={() => window.location.reload()}>{t.registerAnother}</button>
      </div>
    );
  }

  return (
    <form action={action} className="reg">
      <input type="hidden" name="seminar" value={seminar.slug} />
      <input type="hidden" name="lang" value={lang} />
      <input type="hidden" name="group" value={groupId} />
      <input type="hidden" name="studio" value={studio} />
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hp" aria-hidden />

      <div className="reg-main">
        {/* 1. Studio */}
        <section className="step">
          <h3 className="step-title"><span>1</span>{t.stepStudio}</h3>
          <div className="studios" role="radiogroup" aria-label={t.stepStudio}>
            {seminar.studios.map((s) => (
              <button key={s} type="button" role="radio" aria-checked={studio === s} className={studio === s ? "on" : undefined} onClick={() => setStudio(s)}>
                {s}
              </button>
            ))}
          </div>
        </section>

        {/* 2. Group = the timetable */}
        <section className="step">
          <h3 className="step-title"><span>2</span>{t.stepGroup}</h3>
          <div className="glist" role="radiogroup" aria-label={t.stepGroup}>
            {items.map((it) =>
              it.type === "break" ? (
                <div key={"b" + it.time} className="gbreak">
                  <span>{it.time}</span>
                  {tr(breakLabel, lang)}
                </div>
              ) : (
                <button
                  key={it.g.id}
                  type="button"
                  role="radio"
                  aria-checked={groupId === it.g.id}
                  className={`grow${groupId === it.g.id ? " on" : ""}`}
                  onClick={() => setGroupId(it.g.id)}
                >
                  <span className="grow-times">
                    {it.g.sessions.map((s) => (
                      <span key={s.time} className={coachClass(s.coach)}>
                        <b>{s.time}</b>
                        <i>{s.coach}</i>
                      </span>
                    ))}
                  </span>
                  <span className="grow-main">
                    <span className="grow-label">{tr(it.g.label, lang)}</span>
                    <span className="grow-meta">
                      {kindLabels[lang][it.g.kind]}
                      {it.g.sessions.length > 1 && <> · {t.lessonsNote}</>}
                    </span>
                  </span>
                  <span className="grow-check" aria-hidden>✓</span>
                </button>
              ),
            )}
          </div>
          {tr(seminar.note, lang) && <p className="step-note">{tr(seminar.note, lang)}</p>}
          {group?.kind === "both" && (
            <div className="seg" role="radiogroup" aria-label={t.format}>
              <span>{t.format}:</span>
              {(["solo", "couple"] as const).map((k) => (
                <label key={k} className={choice === k ? "on" : undefined}>
                  <input type="radio" name="kind" value={k} checked={choice === k} onChange={() => setChoice(k)} />
                  {k === "solo" ? t.solo : t.couple}
                </label>
              ))}
            </div>
          )}
        </section>

        {/* 3. Participant(s) */}
        <section className={`step${kind ? "" : " dim"}`}>
          <h3 className="step-title"><span>3</span>{kind === "couple" ? t.couple : isTeacher ? t.teacher : t.stepPerson}</h3>
          {kind ? (
            <div className="form fields">
              <div className="frow">
                <label>{t.firstName}<input name="p1_first" required maxLength={80} /></label>
                <label>{t.lastName}<input name="p1_last" required maxLength={80} /></label>
                {!isTeacher && (
                  <label className="year">{t.birthYear}<input name="p1_birth_year" required inputMode="numeric" pattern="\d{4}" placeholder={t.yearPh} maxLength={4} /></label>
                )}
              </div>
              {kind === "couple" && (
                <div className="frow">
                  <label>{t.partnerFirst}<input name="p2_first" required maxLength={80} /></label>
                  <label>{t.partnerLast}<input name="p2_last" required maxLength={80} /></label>
                  <label className="year">{t.birthYear}<input name="p2_birth_year" required inputMode="numeric" pattern="\d{4}" placeholder={t.yearPh} maxLength={4} /></label>
                </div>
              )}
            </div>
          ) : (
            <p className="step-hint">{t.chooseGroup}</p>
          )}
        </section>

        {/* 4. Contact */}
        <section className={`step${kind ? "" : " dim"}`}>
          <h3 className="step-title"><span>4</span>{t.stepContact}</h3>
          {kind && (
            <div className="form fields">
              <div className="frow two">
                <label>{t.email} <small>{t.emailHint}</small><input name="email" type="email" required maxLength={200} /></label>
                <label>{t.phone} <small>{t.optional}</small><input name="phone" type="tel" maxLength={40} /></label>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Summary */}
      <aside className="reg-side">
        <div className="sumcard">
          <div className="sumcard-title">{t.summary}</div>
          <dl>
            <div><dt>{t.group}</dt><dd>{group ? tr(group.label, lang) : <span className="muted">{t.notChosen}</span>}</dd></div>
            {group && (
              <div><dt>{t.timetable}</dt><dd>{group.sessions.map((s) => `${s.time} ${s.coach}`).join(" · ")}</dd></div>
            )}
            {kind && <div><dt>{t.format}</dt><dd>{kindLabels[lang][kind]}</dd></div>}
            <div><dt>{t.studio}</dt><dd>{studio || <span className="muted">{t.notChosen}</span>}</dd></div>
          </dl>
          <div className="sum-total">
            <span>{t.total}</span>
            <b>{total} ₾</b>
          </div>
          {kind === "couple" && <p className="sum-sub">{seminar.feePerPerson} ₾ × 2</p>}
          {state?.error && <div className="notice err">{state.error}</div>}
          <button className="btn btn-red sum-btn" disabled={pending || !kind || !studio}>
            {pending ? t.sending : t.register}
          </button>
          {tr(seminar.feeNote, lang) && <p className="sum-note">{tr(seminar.feeNote, lang)}</p>}
        </div>
      </aside>
    </form>
  );
}
