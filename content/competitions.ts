// შეჯიბრებები. TODO: სანიმუშო მონაცემები — ჩაანაცვლეთ რეალურით
// (მომავალში შესაძლოა წამოვიდეს GNDSF.ge-დან ან ბაზიდან).
export type Competition = {
  slug: string;
  title: string;
  date: string; // YYYY-MM-DD
  city: string;
  venue: string;
  disciplines: string;
  description: string;
  registrationOpen: boolean;
};

export const competitions: Competition[] = [
  {
    slug: "batumi-open-2027",
    title: "ბათუმის ღია ჩემპიონატი 2027",
    date: "2027-03-14",
    city: "ბათუმი",
    venue: "სპორტის სასახლე",
    disciplines: "სტანდარტი და ლათინური",
    description:
      "ყოველწლიური ღია ჩემპიონატი ყველა ასაკობრივ კატეგორიაში. მონაწილეობა შეუძლიათ საქართველოს და უცხოეთის კლუბების წყვილებს.",
    registrationOpen: false,
  },
  {
    slug: "black-sea-cup-2027",
    title: "„შავი ზღვის თასი“ — ბავშვები და იუნიორები",
    date: "2027-04-05",
    city: "ქობულეთი",
    venue: "ქობულეთის სპორტული დარბაზი",
    disciplines: "ლათინური",
    description: "შეჯიბრება ბავშვთა და იუნიორთა კატეგორიებისთვის.",
    registrationOpen: false,
  },
  {
    slug: "adjara-championship-2027",
    title: "აჭარის ჩემპიონატი",
    date: "2027-05-22",
    city: "ბათუმი",
    venue: "სპორტის სასახლე",
    disciplines: "სტანდარტი, ლათინური, 10 ცეკვა",
    description: "აჭარის ავტონომიური რესპუბლიკის ოფიციალური ჩემპიონატი.",
    registrationOpen: false,
  },
];

export function sortedCompetitions() {
  return [...competitions].sort((a, b) => a.date.localeCompare(b.date));
}

export function upcomingCompetitions(today = new Date()) {
  const t = today.toISOString().slice(0, 10);
  return sortedCompetitions().filter((c) => c.date >= t);
}

export function getCompetition(slug: string) {
  return competitions.find((c) => c.slug === slug);
}
