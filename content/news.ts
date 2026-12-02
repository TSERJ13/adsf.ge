// სიახლეები. TODO: სანიმუშო მონაცემები — ჩაანაცვლეთ რეალურით.
export type NewsItem = {
  slug: string;
  title: string;
  date: string; // YYYY-MM-DD
  category: string;
  excerpt: string;
  body: string[];
  image?: string; // /public-ში არსებული ფოტო; თუ არ არის, ჩანს ლოგო
  tone?: "light" | "dark" | "rose";
};

export const news: NewsItem[] = [
  {
    slug: "national-championship-medals",
    title: "აჭარელმა წყვილებმა საქართველოს ჩემპიონატზე 6 მედალი მოიპოვეს",
    date: "2026-11-28",
    category: "შედეგები",
    excerpt: "ფედერაციის სპორტსმენები ოთხ ასაკობრივ კატეგორიაში ფინალში გავიდნენ.",
    body: [
      "ფედერაციის სპორტსმენები ოთხ ასაკობრივ კატეგორიაში ფინალში გავიდნენ და ჯამში ექვსი მედალი მოიპოვეს.",
      "ვულოცავთ სპორტსმენებს, მწვრთნელებს და მშობლებს!",
    ],
    tone: "light",
  },
  {
    slug: "batumi-open-registration",
    title: "იწყება რეგისტრაცია ბათუმის ღია ჩემპიონატზე",
    date: "2026-12-02",
    category: "ანონსი",
    excerpt: "რეგისტრაცია ღიაა ყველა კატეგორიისთვის.",
    body: [
      "ბათუმის ღია ჩემპიონატი 2027 გაიმართება 14 მარტს, სპორტის სასახლეში.",
      "რეგისტრაცია ღიაა ყველა ასაკობრივი კატეგორიისთვის.",
    ],
    tone: "dark",
  },
  {
    slug: "coach-education-program",
    title: "მწვრთნელებისთვის ახალი სასწავლო პროგრამა",
    date: "2026-11-24",
    category: "განათლება",
    excerpt: "ფედერაცია იწყებს მწვრთნელთა კვალიფიკაციის ამაღლების პროგრამას.",
    body: ["ფედერაცია იწყებს მწვრთნელთა კვალიფიკაციის ამაღლების პროგრამას."],
    tone: "rose",
  },
];

export function sortedNews() {
  return [...news].sort((a, b) => b.date.localeCompare(a.date));
}

export function getNews(slug: string) {
  return news.find((n) => n.slug === slug);
}
