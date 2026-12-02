const months = [
  "იანვარი", "თებერვალი", "მარტი", "აპრილი", "მაისი", "ივნისი",
  "ივლისი", "აგვისტო", "სექტემბერი", "ოქტომბერი", "ნოემბერი", "დეკემბერი",
];
const short = ["იან", "თებ", "მარ", "აპრ", "მაი", "ივნ", "ივლ", "აგვ", "სექ", "ოქტ", "ნოე", "დეკ"];

function parts(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return { y, m: m - 1, d };
}

/** "14 მარტი, 2027" */
export function formatDate(iso: string) {
  const { y, m, d } = parts(iso);
  return `${d} ${months[m]}, ${y}`;
}

/** "28 ნოემბერი" */
export function formatDayMonth(iso: string) {
  const { m, d } = parts(iso);
  return `${d} ${months[m]}`;
}

export function day(iso: string) {
  return String(parts(iso).d).padStart(2, "0");
}

export function monthShort(iso: string) {
  return short[parts(iso).m];
}
