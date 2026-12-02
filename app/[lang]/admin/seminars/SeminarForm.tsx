"use client";

import { useActionState, useState } from "react";
import { slugify, type GroupKind, type Seminar, type SeminarGroup } from "@/content/seminars";
import { saveSeminar, type SaveState } from "../actions";

type LText = { ka: string; ru: string; en: string };
const emptyL = (): LText => ({ ka: "", ru: "", en: "" });
const kinds: { v: GroupKind; label: string }[] = [
  { v: "solo", label: "სოლო" },
  { v: "couple", label: "წყვილი" },
  { v: "both", label: "სოლო ან წყვილი (თავად ირჩევს)" },
  { v: "teacher", label: "პედაგოგები" },
];

const DEFAULT_FEE_NOTE: LText = {
  ka: "საფასური გადაიხდება სტუდიის მეშვეობით.",
  ru: "Оплата производится через студию.",
  en: "The fee is paid through your studio.",
};

function LangInputs({ value, onChange, label, required, multiline }: {
  value: LText; onChange: (v: LText) => void; label: string; required?: boolean; multiline?: boolean;
}) {
  const Field = multiline ? "textarea" : "input";
  return (
    <div className="full l3">
      <span className="field-label">{label}</span>
      <div className="l3-row">
        {(["ka", "ru", "en"] as const).map((l) => (
          <label key={l} className="l3-item">
            <em>{l === "ka" ? "ქარ" : l === "ru" ? "РУС" : "ENG"}</em>
            <Field
              value={value[l]}
              required={required && l === "ka"}
              rows={multiline ? 2 : undefined}
              placeholder={l === "ka" ? "" : "არასავალდებულო"}
              onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange({ ...value, [l]: e.target.value })}
            />
          </label>
        ))}
      </div>
    </div>
  );
}

export default function SeminarForm({ seminar, defaultStudios }: { seminar?: Seminar; defaultStudios: string[] }) {
  const [state, action, pending] = useActionState<SaveState, FormData>(saveSeminar, null);
  const [title, setTitleState] = useState<LText>(seminar?.title ?? emptyL());
  const [slug, setSlug] = useState(seminar?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(!!seminar);
  // While creating, suggest the URL name from the Georgian title until the admin edits it.
  const setTitle = (v: LText) => {
    setTitleState(v);
    if (!slugTouched) setSlug(slugify(v.ka));
  };
  const [startDate, setStart] = useState(seminar?.startDate ?? "");
  const [endDate, setEnd] = useState(seminar?.endDate ?? "");
  const [fee, setFee] = useState(String(seminar?.feePerPerson ?? 50));
  const [open, setOpen] = useState(seminar?.registrationOpen ?? false);
  const [feeNote, setFeeNote] = useState<LText>(seminar?.feeNote ?? DEFAULT_FEE_NOTE);
  const [note, setNote] = useState<LText>(seminar?.note ?? emptyL());
  const [studios, setStudios] = useState((seminar?.studios ?? defaultStudios).join("\n"));
  const [breaks, setBreaks] = useState((seminar?.breaks ?? ["13:00"]).join(", "));
  const [groups, setGroups] = useState<SeminarGroup[]>(
    seminar?.groups ?? [{ id: "", label: emptyL(), kind: "solo", sessions: [{ time: "", coach: "" }] }],
  );

  const setGroup = (i: number, g: Partial<SeminarGroup>) => setGroups((gs) => gs.map((x, j) => (j === i ? { ...x, ...g } : x)));
  const move = (i: number, d: number) =>
    setGroups((gs) => {
      const n = [...gs];
      const j = i + d;
      if (j < 0 || j >= n.length) return gs;
      [n[i], n[j]] = [n[j], n[i]];
      return n;
    });

  const payload = JSON.stringify({
    id: seminar?.id,
    slug,
    title,
    startDate,
    endDate,
    registrationOpen: open,
    feePerPerson: Number(fee),
    feeNote,
    note,
    studios: studios.split("\n"),
    breaks: breaks.split(",").map((b) => b.trim()),
    groups,
  });

  return (
    <form action={action} className="form admin-form">
      <input type="hidden" name="data" value={payload} />

      <fieldset>
        <legend>ძირითადი</legend>
        <LangInputs label="სემინარის სახელი" value={title} onChange={setTitle} required />
        <label className="full">ბმულის სახელი <small>ლათინური ასოები, ციფრები და ტირე</small>
          <div className="slug-input">
            <span>adsf.ge/seminars/</span>
            <input
              value={slug}
              required
              pattern="[a-z0-9]+(-[a-z0-9]+)*"
              onChange={(e) => { setSlugTouched(true); setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-")); }}
            />
          </div>
          {seminar && seminar.slug !== slug && <small className="warn">ბმული შეიცვლება — ძველი ბმული აღარ იმუშავებს.</small>}
        </label>
        <label>დაწყება<input type="date" value={startDate} onChange={(e) => { setStart(e.target.value); if (!endDate) setEnd(e.target.value); }} required /></label>
        <label>დასრულება<input type="date" value={endDate} onChange={(e) => setEnd(e.target.value)} required /></label>
        <label>საფასური ერთ მონაწილეზე (₾)<input type="number" min={0} value={fee} onChange={(e) => setFee(e.target.value)} required /></label>
        <label className="check"><input type="checkbox" checked={open} onChange={(e) => setOpen(e.target.checked)} /> რეგისტრაცია ღიაა</label>
        <LangInputs label="გადახდის შენიშვნა (წერილში და საიტზე)" value={feeNote} onChange={setFeeNote} />
        <LangInputs label="დამატებითი შენიშვნა განრიგში" value={note} onChange={setNote} multiline />
      </fieldset>

      <fieldset>
        <legend>სტუდიები და დასვენება</legend>
        <label>სტუდიები <small>თითო ხაზზე ერთი</small><textarea rows={7} value={studios} onChange={(e) => setStudios(e.target.value)} /></label>
        <label>დასვენების დრო <small>მაგ. 13:00 (რამდენიმე — მძიმით)</small><input value={breaks} onChange={(e) => setBreaks(e.target.value)} /></label>
      </fieldset>

      <fieldset className="groups">
        <legend>ჯგუფები</legend>
        {groups.map((g, i) => (
          <div key={i} className="group-card full">
            <div className="group-card-head">
              <b>ჯგუფი №{i + 1}</b>
              <span>
                <button type="button" onClick={() => move(i, -1)} disabled={i === 0} title="ზემოთ">↑</button>
                <button type="button" onClick={() => move(i, 1)} disabled={i === groups.length - 1} title="ქვემოთ">↓</button>
                <button type="button" className="danger" onClick={() => setGroups((gs) => gs.filter((_, j) => j !== i))} title="წაშლა">წაშლა</button>
              </span>
            </div>
            <LangInputs label="სახელი" value={g.label} onChange={(label) => setGroup(i, { label })} required />
            <label className="full">ტიპი
              <select value={g.kind} onChange={(e) => setGroup(i, { kind: e.target.value as GroupKind })}>
                {kinds.map((k) => <option key={k.v} value={k.v}>{k.label}</option>)}
              </select>
            </label>
            <div className="full sessions">
              <span className="field-label">გაკვეთილები <small>(ერთ ჯგუფს შეიძლება ჰქონდეს რამდენიმე)</small></span>
              {g.sessions.map((s, k) => (
                <div key={k} className="session-row">
                  <input type="time" value={s.time} onChange={(e) => setGroup(i, { sessions: g.sessions.map((x, m) => (m === k ? { ...x, time: e.target.value } : x)) })} required />
                  <input placeholder="მწვრთნელი" value={s.coach} onChange={(e) => setGroup(i, { sessions: g.sessions.map((x, m) => (m === k ? { ...x, coach: e.target.value } : x)) })} required />
                  {g.sessions.length > 1 && (
                    <button type="button" onClick={() => setGroup(i, { sessions: g.sessions.filter((_, m) => m !== k) })} title="წაშლა">✕</button>
                  )}
                </div>
              ))}
              <button type="button" className="link as-button" onClick={() => setGroup(i, { sessions: [...g.sessions, { time: "", coach: "" }] })}>+ გაკვეთილი</button>
            </div>
          </div>
        ))}
        <button
          type="button"
          className="btn btn-light full"
          onClick={() => setGroups((gs) => [...gs, { id: "", label: emptyL(), kind: "solo", sessions: [{ time: "", coach: "" }] }])}
        >
          + ჯგუფის დამატება
        </button>
      </fieldset>

      {state?.error && <div className="notice err">{state.error}</div>}
      <button className="btn btn-red" disabled={pending}>{pending ? "ინახება…" : seminar ? "შენახვა" : "სემინარის შექმნა"}</button>
    </form>
  );
}
