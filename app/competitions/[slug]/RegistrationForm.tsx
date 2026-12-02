"use client";

import { useActionState } from "react";
import { ageCategories, disciplines } from "@/content/registration";
import { submitRegistration, type FormState } from "./actions";

export default function RegistrationForm({ competition }: { competition: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(submitRegistration, null);

  if (state?.ok) {
    return (
      <div className="notice ok">
        <b>რეგისტრაცია მიღებულია.</b> დადასტურებისთვის ფედერაცია დაგიკავშირდებათ.
      </div>
    );
  }

  return (
    <form action={action} className="form">
      <input type="hidden" name="competition" value={competition} />
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hp" aria-hidden />

      <fieldset>
        <legend>სპორტსმენები</legend>
        <label>სპორტსმენი (სახელი, გვარი)<input name="partner1_name" required maxLength={120} /></label>
        <label>დაბადების თარიღი<input name="partner1_birth" type="date" required /></label>
        <label>პარტნიორი (სახელი, გვარი) <small>არასავალდებულო სოლოსთვის</small><input name="partner2_name" maxLength={120} /></label>
        <label>პარტნიორის დაბადების თარიღი<input name="partner2_birth" type="date" /></label>
      </fieldset>

      <fieldset>
        <legend>კლუბი და კატეგორია</legend>
        <label>კლუბი<input name="club" required maxLength={160} /></label>
        <label>მწვრთნელი<input name="coach" required maxLength={160} /></label>
        <label>ასაკობრივი კატეგორია
          <select name="age_category" required defaultValue="">
            <option value="" disabled>აირჩიეთ</option>
            {ageCategories.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
        <label>დისციპლინა
          <select name="discipline" required defaultValue="">
            <option value="" disabled>აირჩიეთ</option>
            {disciplines.map((d) => <option key={d}>{d}</option>)}
          </select>
        </label>
      </fieldset>

      <fieldset>
        <legend>კონტაქტი</legend>
        <label>ტელეფონი<input name="phone" type="tel" required maxLength={40} /></label>
        <label>ელ-ფოსტა<input name="email" type="email" required maxLength={200} /></label>
        <label className="full">შენიშვნა <small>არასავალდებულო</small><textarea name="note" rows={3} maxLength={1000} /></label>
      </fieldset>

      {state?.error && <div className="notice err">{state.error}</div>}
      <button className="btn btn-red" disabled={pending}>{pending ? "იგზავნება…" : "რეგისტრაციის გაგზავნა"}</button>
    </form>
  );
}
