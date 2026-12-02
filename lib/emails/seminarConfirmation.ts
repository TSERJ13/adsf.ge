import type { Dict } from "@/lib/dict";
import { esc } from "@/lib/email";

type Data = {
  t: Dict;
  lang: string;
  seminarTitle: string;
  dates: string;
  names: string;
  groupTime: string;
  groupLabel: string;
  coach: string;
  kind: string;
  studio: string;
  fee: number;
  feeNote: string;
  scheduleUrl: string;
  siteUrl: string;
  orgName: [string, string];
  orgFull: string;
};

const INK = "#111a2b";
const GOLD = "#bf9a4e";
const IVORY = "#f8f5ef";
const LINE = "#e4dccd";
const MUTED = "#7a8193";
const FONT = "'Noto Sans Georgian','Noto Sans','Segoe UI',Arial,sans-serif";
const SERIF = "'Noto Serif Georgian','Noto Serif',Georgia,serif";

const row = (label: string, value: string) => `
  <tr>
    <td style="padding:12px 0;border-bottom:1px solid ${LINE};font:13px ${FONT};color:${MUTED};width:120px;vertical-align:top">${label}</td>
    <td style="padding:12px 0;border-bottom:1px solid ${LINE};font:15px ${FONT};color:${INK};vertical-align:top">${value}</td>
  </tr>`;

export function seminarConfirmationEmail(d: Data) {
  const { t } = d;
  const logo = `${d.siteUrl}/email-logo.png`;
  return `<!DOCTYPE html>
<html lang="${d.lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(t.mailEyebrow)}</title></head>
<body style="margin:0;padding:0;background:${IVORY}">
<div style="display:none;max-height:0;overflow:hidden">${esc(t.mailTitle)} — ${esc(d.names)}, ${esc(d.groupTime)}. ${d.fee} ₾.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${IVORY}">
<tr><td align="center" style="padding:32px 12px">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid ${LINE}">
    <tr><td style="background:${INK};padding:28px 32px">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
        <td width="72" style="vertical-align:middle"><img src="${logo}" width="64" alt="ADSF" style="display:block;border:0;width:64px;height:auto"></td>
        <td style="vertical-align:middle;padding-left:14px;font:bold 15px/1.35 ${SERIF};color:#ffffff">${esc(d.orgName[0])}<br>${esc(d.orgName[1])}</td>
      </tr></table>
    </td></tr>
    <tr><td style="height:4px;background:${GOLD};font-size:0;line-height:0">&nbsp;</td></tr>
    <tr><td style="padding:36px 32px 8px">
      <div style="font:600 11px ${FONT};letter-spacing:2px;color:${GOLD};text-transform:uppercase">${esc(t.mailEyebrow)}</div>
      <div style="font:bold 24px/1.3 ${SERIF};color:${INK};margin-top:10px">${esc(t.mailTitle)}</div>
      <div style="font:15px/1.7 ${FONT};color:#4a5264;margin-top:12px">
        ${esc(t.mailThanks)} <b style="color:${INK}">${esc(d.seminarTitle)}</b> (${esc(d.dates)}).
      </div>
    </td></tr>
    <tr><td style="padding:16px 32px 0">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
        ${row(esc(t.participant), `<b>${esc(d.names)}</b>`)}
        ${row(esc(t.group), `<span style="font:bold 16px ${SERIF};color:${GOLD}">${esc(d.groupTime)}</span>&nbsp; ${esc(d.groupLabel)}`)}
        ${row(esc(t.mailCoach), esc(d.coach))}
        ${row(esc(t.format), esc(d.kind))}
        ${row(esc(t.studio), esc(d.studio))}
      </table>
    </td></tr>
    <tr><td style="padding:24px 32px 8px">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${IVORY};border-radius:12px">
        <tr>
          <td style="padding:18px 20px;font:13px ${FONT};color:${MUTED}">${esc(t.mailToPay)}<br><span style="font:12.5px/1.6 ${FONT};color:#4a5264">${esc(d.feeNote)}</span></td>
          <td align="right" style="padding:18px 20px;font:bold 28px ${SERIF};color:${INK};white-space:nowrap">${d.fee} ₾</td>
        </tr>
      </table>
    </td></tr>
    <tr><td style="padding:20px 32px 36px">
      <a href="${d.scheduleUrl}" style="display:inline-block;background:${INK};color:#ffffff;text-decoration:none;font:600 14px ${FONT};padding:13px 26px;border-radius:999px">${esc(t.mailViewSchedule)}</a>
    </td></tr>
    <tr><td style="font-size:0;line-height:0">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
        <td width="33%" style="height:4px;background:#c8202a"></td><td width="34%" style="height:4px;background:#ffffff;border-top:1px solid ${LINE}"></td><td width="33%" style="height:4px;background:#1e5bb0"></td>
      </tr></table>
    </td></tr>
    <tr><td style="padding:20px 32px 26px;font:12px/1.7 ${FONT};color:${MUTED}">
      ${esc(d.orgFull)} · <a href="${d.siteUrl}" style="color:${MUTED}">adsf.ge</a><br>
      ${esc(t.mailAuto)}
    </td></tr>
  </table>
</td></tr>
</table>
</body></html>`;
}
