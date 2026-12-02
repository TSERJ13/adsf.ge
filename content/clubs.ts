import type { L } from "@/lib/i18n";

// წევრი კლუბები / სტუდიები. TODO: დაამატეთ ქალაქი, მწვრთნელი, ტელეფონი.
export type Club = { name: string; city?: L; phone?: string };

export const clubs: Club[] = [
  { name: "Arabeski" },
  { name: "Terra" },
  { name: "Nike" },
  { name: "Las Vegas" },
  { name: "S_T Dance Studio" },
  { name: "BT ART" },
  { name: "Evrazia" },
];
