"use client";

import { useActionState, useState } from "react";
import type { Seminar } from "@/content/seminars";
import { groupSessions } from "@/content/seminars";
import { statusLabels, type RegRow } from "@/lib/admin/studioReport";
import { updateRegistration, type RegEditState } from "../../../../actions";

export default function RegEditForm({ sem, reg, back }: { sem: Seminar; reg: RegRow; back: string }) {
  const [state, action, pending] = useActionState<RegEditState, FormData>(updateRegistration, null);
  const [groupId, setGroupId] = useState(reg.group_id);
  const [choice, setChoice] = useState(reg.kind === "couple" ? "couple" : "solo");
  const group = sem.groups.find((g) => g.id === groupId);
  const kind = !group ? reg.kind : group.kind === "both" ? choice : group.kind;
  const fee = (kind === "couple" ? 2 : 1) * sem.feePerPerson;

  return (
    <form action={action} className="form admin-form">
      <input type="hidden" name="id" value={reg.id} />
      <input type="hidden" name="seminarId" value={sem.id} />
      <input type="hidden" name="back" value={back} />

      <fieldset>
        <legend>სტუდია და ჯგუფი</legend>
        <label>სტუდია
          <select name="studio" defaultValue={reg.studio}>
            {!sem.studios.includes(reg.studio) && <option value={reg.studio}>{reg.studio} (სიაში აღარ არის)</option>}
            {sem.studios.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        <label>ჯგუფი
          <select name="group" value={groupId} onChange={(e) => setGroupId(e.target.value)}>
            {sem.groups.map((g) => <option key={g.id} value={g.id}>{g.label.ka} — {groupSessions(g)}</option>)}
          </select>
        </label>
        {group?.kind === "both" && (
          <label>ფორმატი
            <select name="kind" value={choice} onChange={(e) => setChoice(e.target.value)}>
              <option value="solo">სოლო</option>
              <option value="couple">წყვილი</option>
            </select>
          </label>
        )}
        <label>სტატუსი
          <select name="status" defaultValue={reg.status}>
            {Object.entries(statusLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
      </fieldset>

      <fieldset className="three">
        <legend>{kind === "couple" ? "წყვილი" : kind === "teacher" ? "პედაგოგი" : "მონაწილე"}</legend>
        <label>სახელი<input name="p1_first" defaultValue={reg.p1_first} required maxLength={80} /></label>
        <label>გვარი<input name="p1_last" defaultValue={reg.p1_last} required maxLength={80} /></label>
        <label>დაბადების წელი<input name="p1_birth_year" defaultValue={reg.p1_birth_year ?? ""} inputMode="numeric" maxLength={4} /></label>
        {kind === "couple" && (
          <>
            <label>პარტნიორის სახელი<input name="p2_first" defaultValue={reg.p2_first ?? ""} required maxLength={80} /></label>
            <label>პარტნიორის გვარი<input name="p2_last" defaultValue={reg.p2_last ?? ""} required maxLength={80} /></label>
            <label>დაბადების წელი<input name="p2_birth_year" defaultValue={reg.p2_birth_year ?? ""} inputMode="numeric" maxLength={4} required /></label>
          </>
        )}
      </fieldset>

      <fieldset>
        <legend>კონტაქტი</legend>
        <label>ელ-ფოსტა<input name="email" type="email" defaultValue={reg.email} required maxLength={200} /></label>
        <label>ტელეფონი<input name="phone" type="tel" defaultValue={reg.phone ?? ""} maxLength={40} /></label>
      </fieldset>

      <p className="fee">თანხა: <b>{fee} ₾</b></p>
      {state?.error && <div className="notice err">{state.error}</div>}
      <div className="cta" style={{ marginTop: 0 }}>
        <button className="btn btn-red" disabled={pending}>{pending ? "ინახება…" : "შენახვა"}</button>
        <a href={back} className="link">გაუქმება</a>
      </div>
    </form>
  );
}
