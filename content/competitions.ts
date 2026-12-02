import type { L } from "@/lib/i18n";

// შეჯიბრებები. TODO: სანიმუშო მონაცემები — ჩაანაცვლეთ რეალურით.
export type Competition = {
  slug: string;
  title: L;
  date: string; // YYYY-MM-DD
  city: L;
  venue: L;
  disciplines: L;
  description: L;
};

const batumi: L = { ka: "ბათუმი", ru: "Батуми", en: "Batumi" };
const palace: L = { ka: "სპორტის სასახლე", ru: "Дворец спорта", en: "Sports Palace" };

export const competitions: Competition[] = [
  {
    slug: "batumi-open-2027",
    title: { ka: "ბათუმის ღია ჩემპიონატი 2027", ru: "Открытый чемпионат Батуми 2027", en: "Batumi Open Championship 2027" },
    date: "2027-03-14",
    city: batumi,
    venue: palace,
    disciplines: { ka: "სტანდარტი და ლათინური", ru: "Стандарт и латина", en: "Standard and Latin" },
    description: {
      ka: "ყოველწლიური ღია ჩემპიონატი ყველა ასაკობრივ კატეგორიაში. მონაწილეობა შეუძლიათ საქართველოს და უცხოეთის კლუბების წყვილებს.",
      ru: "Ежегодный открытый чемпионат во всех возрастных категориях. Участвовать могут пары клубов Грузии и других стран.",
      en: "Annual open championship in all age categories, open to couples from clubs in Georgia and abroad.",
    },
  },
  {
    slug: "black-sea-cup-2027",
    title: { ka: "„შავი ზღვის თასი“ — ბავშვები და იუნიორები", ru: "«Кубок Черного моря» — дети и юниоры", en: "Black Sea Cup — Juveniles and Juniors" },
    date: "2027-04-05",
    city: { ka: "ქობულეთი", ru: "Кобулети", en: "Kobuleti" },
    venue: { ka: "ქობულეთის სპორტული დარბაზი", ru: "Спортивный зал Кобулети", en: "Kobuleti Sports Hall" },
    disciplines: { ka: "ლათინური", ru: "Латина", en: "Latin" },
    description: {
      ka: "შეჯიბრება ბავშვთა და იუნიორთა კატეგორიებისთვის.",
      ru: "Соревнование для детских и юниорских категорий.",
      en: "Competition for juvenile and junior categories.",
    },
  },
  {
    slug: "adjara-championship-2027",
    title: { ka: "აჭარის ჩემპიონატი", ru: "Чемпионат Аджарии", en: "Adjara Championship" },
    date: "2027-05-22",
    city: batumi,
    venue: palace,
    disciplines: { ka: "სტანდარტი, ლათინური, 10 ცეკვა", ru: "Стандарт, латина, 10 танцев", en: "Standard, Latin, 10 Dance" },
    description: {
      ka: "აჭარის ავტონომიური რესპუბლიკის ოფიციალური ჩემპიონატი.",
      ru: "Официальный чемпионат Автономной Республики Аджария.",
      en: "Official championship of the Autonomous Republic of Adjara.",
    },
  },
];

export const sortedCompetitions = () => [...competitions].sort((a, b) => a.date.localeCompare(b.date));

export function upcomingCompetitions(today = new Date()) {
  const t = today.toISOString().slice(0, 10);
  return sortedCompetitions().filter((c) => c.date >= t);
}

export const getCompetition = (slug: string) => competitions.find((c) => c.slug === slug);
