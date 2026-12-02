"use client";

import { useActionState, useState } from "react";
import { groupSessions, type Seminar } from "@/content/seminars";
import { submitSeminar, type SeminarFormState } from "./actions";

export default function SeminarForm({ seminar }: { seminar: Seminar }) {
  const [state, action, pending] = useActionState<SeminarFormState, FormData>(submitSeminar, null);
  const [groupId, setGroupId] = useState("");
  const [choice, setChoice] = useState<"solo" | "couple">("solo");
  const [formKey, setFormKey] = useState(0);

  const group = seminar.groups.find((g) => g.id === groupId);
  const kind = !group ? null : group.kind === "both" ? choice : group.kind;
  const isTeacher = kind === "teacher";

  if (state?.ok) {
    return (
      <div className="notice ok">
        <b>რეგისტრაცია მიღებულია.</b>
        {state.summary && <div style={{ marginTop: 6 }}>{state.summary}</div>}
        <div style={{ marginTop: 6 }}>დადასტურება გამოგეგზავნებათ ელ-ფოსტაზე.</div>
        <button
          className="link as-button"
          style={{ marginTop: 14 }}
          onClick={() => {
            setGroupId("");
            setFormKey((k) => k + 1);
            window.location.reload();
          }}
        >
          კიდევ ერთის რეგისტრაცია
        </button>
      </div>
    );
  }

  return (
    <form action={action} className="form" key={formKey}>
      <input type="hidden" name="seminar" value={seminar.slug} />
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hp" aria-hidden />

      <fieldset>
        <legend>1. სტუდია და ჯგუფი</legend>
        <label>სტუდია
          <select name="studio" required defaultValue="">
            <option value="" disabled>აირჩიეთ სტუდია</option>
            {seminar.studios.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        <label>ჯგუფი
          <select name="group" required value={groupId} onChange={(e) => setGroupId(e.target.value)}>
            <option value="" disabled>აირჩიეთ ჯგუფი</option>
            {seminar.groups.map((g) => (
              <option key={g.id} value={g.id}>{g.label} — {groupSessions(g)}</option>
            ))}
          </select>
        </label>
        {group && group.sessions.length > 1 && (
          <p className="full small-note" style={{ margin: 0 }}>
            ეს ერთი ჯგუფია ორი გაკვეთილით: {groupSessions(group)}. მონაწილე ორივეს ესწრება.
          </p>
        )}
        {group?.kind === "both" && (
          <div className="full choice">
            <span>ფორმატი</span>
            <label className="radio"><input type="radio" name="kind" value="solo" checked={choice === "solo"} onChange={() => setChoice("solo")} /> სოლო</label>
            <label className="radio"><input type="radio" name="kind" value="couple" checked={choice === "couple"} onChange={() => setChoice("couple")} /> წყვილი</label>
          </div>
        )}
      </fieldset>

      {kind && (
        <fieldset className="three">
          <legend>2. {kind === "couple" ? "წყვილი" : isTeacher ? "პედაგოგი" : "მონაწილე"}</legend>
          <label>სახელი<input name="p1_first" required maxLength={80} /></label>
          <label>გვარი<input name="p1_last" required maxLength={80} /></label>
          {!isTeacher && (
            <label>დაბადების წელი<input name="p1_birth_year" required inputMode="numeric" pattern="\d{4}" placeholder="მაგ. 2014" maxLength={4} /></label>
          )}
          {kind === "couple" && (
            <>
              <label>პარტნიორის სახელი<input name="p2_first" required maxLength={80} /></label>
              <label>პარტნიორის გვარი<input name="p2_last" required maxLength={80} /></label>
              <label>დაბადების წელი<input name="p2_birth_year" required inputMode="numeric" pattern="\d{4}" placeholder="მაგ. 2014" maxLength={4} /></label>
            </>
          )}
        </fieldset>
      )}

      {kind && (
        <fieldset>
          <legend>3. კონტაქტი</legend>
          <label>ელ-ფოსტა <small>აქ მოვა დადასტურება</small><input name="email" type="email" required maxLength={200} /></label>
          <label>ტელეფონი <small>არასავალდებულო</small><input name="phone" type="tel" maxLength={40} /></label>
        </fieldset>
      )}

      {kind && (
        <p className="fee">
          საფასური: <b>{(kind === "couple" ? 2 : 1) * seminar.feePerPerson} ₾</b>
          {kind === "couple" && <span> ({seminar.feePerPerson} ₾ × 2)</span>}
        </p>
      )}

      {state?.error && <div className="notice err">{state.error}</div>}
      <button className="btn btn-red" disabled={pending || !kind}>{pending ? "იგზავნება…" : "რეგისტრაცია"}</button>
    </form>
  );
}
