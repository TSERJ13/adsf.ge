import type { L } from "@/lib/i18n";

// ფედერაციის საკონტაქტო და ზოგადი მონაცემები. TODO: ჩაანაცვლეთ რეალური მონაცემებით.
export const site = {
  shortName: "ADSF",
  name: {
    ka: "აჭარის ავტონომიური რესპუბლიკის სპორტული ცეკვების ფედერაცია",
    ru: "Федерация спортивных танцев Автономной Республики Аджария",
    en: "DanceSport Federation of the Autonomous Republic of Adjara",
  } satisfies L,
  nameShort: {
    ka: "აჭარის ა.რ სპორტცეკვების ფედერაცია",
    ru: "Федерация спортивных танцев Аджарии",
    en: "Adjara DanceSport Federation",
  } satisfies L,
  // ლოგოს გვერდით, ორ ხაზად
  headerLines: {
    ka: ["აჭარის ა.რ", "სპორტცეკვების ფედერაცია"],
    ru: ["Федерация спортивных", "танцев Аджарии"],
    en: ["Adjara DanceSport", "Federation"],
  },
  address: { ka: "ბათუმი, აჭარა", ru: "Батуми, Аджария", en: "Batumi, Adjara" } satisfies L,
  url: "https://www.adsf.ge",
  email: "info@adsf.ge",
  phone: "+995 5XX XX XX XX",
  gndsfUrl: "https://gndsf.ge",
  social: {
    facebook: "https://facebook.com/",
    instagram: "https://instagram.com/",
  },
};

// While the other sections have no content, only the seminar pages are public.
// To bring a section back, move it into `nav` and remove its path from HIDDEN in proxy.ts.
export const nav: { path: string; label: L }[] = [
  { path: "/seminars", label: { ka: "სემინარი", ru: "Семинар", en: "Seminar" } },
  { path: "/participants", label: { ka: "მონაწილეები", ru: "Участники", en: "Participants" } },
];

export const navLater: { path: string; label: L }[] = [
  { path: "/federation", label: { ka: "ფედერაცია", ru: "Федерация", en: "Federation" } },
  { path: "/competitions", label: { ka: "შეჯიბრებები", ru: "Соревнования", en: "Competitions" } },
  { path: "/news", label: { ka: "სიახლეები", ru: "Новости", en: "News" } },
  { path: "/clubs", label: { ka: "კლუბები", ru: "Клубы", en: "Clubs" } },
  { path: "/contact", label: { ka: "კონტაქტი", ru: "Контакты", en: "Contact" } },
];
