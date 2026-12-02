import type { L } from "@/lib/i18n";

// სიახლეები. TODO: სანიმუშო მონაცემები — ჩაანაცვლეთ რეალურით.
export type NewsItem = {
  slug: string;
  date: string; // YYYY-MM-DD
  title: L;
  category: L;
  excerpt: L;
  body: L[];
  image?: string; // /public-ში არსებული ფოტო; თუ არ არის, ჩანს ლოგო
  tone?: "light" | "dark" | "rose";
};

export const news: NewsItem[] = [
  {
    slug: "national-championship-medals",
    date: "2026-11-28",
    title: {
      ka: "აჭარელმა წყვილებმა საქართველოს ჩემპიონატზე 6 მედალი მოიპოვეს",
      ru: "Пары из Аджарии завоевали 6 медалей на чемпионате Грузии",
      en: "Adjara couples win 6 medals at the Georgian Championship",
    },
    category: { ka: "შედეგები", ru: "Результаты", en: "Results" },
    excerpt: {
      ka: "ფედერაციის სპორტსმენები ოთხ ასაკობრივ კატეგორიაში ფინალში გავიდნენ.",
      ru: "Спортсмены федерации вышли в финал в четырех возрастных категориях.",
      en: "Federation athletes reached the final in four age categories.",
    },
    body: [
      {
        ka: "ფედერაციის სპორტსმენები ოთხ ასაკობრივ კატეგორიაში ფინალში გავიდნენ და ჯამში ექვსი მედალი მოიპოვეს.",
        ru: "Спортсмены федерации вышли в финал в четырех возрастных категориях и завоевали шесть медалей.",
        en: "Federation athletes reached the final in four age categories and won six medals in total.",
      },
      {
        ka: "ვულოცავთ სპორტსმენებს, მწვრთნელებს და მშობლებს!",
        ru: "Поздравляем спортсменов, тренеров и родителей!",
        en: "Congratulations to the athletes, coaches and parents!",
      },
    ],
    tone: "light",
  },
  {
    slug: "seminar-registration",
    date: "2026-12-02",
    title: {
      ka: "იწყება რეგისტრაცია 4–6 დეკემბრის სემინარებზე",
      ru: "Открыта регистрация на семинары 4–6 декабря",
      en: "Registration open for the 4–6 December seminars",
    },
    category: { ka: "ანონსი", ru: "Анонс", en: "Announcement" },
    excerpt: {
      ka: "რეგისტრაცია ღიაა ყველა ჯგუფისთვის.",
      ru: "Регистрация открыта для всех групп.",
      en: "Registration is open for all groups.",
    },
    body: [
      {
        ka: "4, 5 და 6 დეკემბერს გაიმართება სემინარები Elena-სთან და Oto-სთან. რეგისტრაცია ღიაა საიტზე, განყოფილებაში „სემინარი“.",
        ru: "4, 5 и 6 декабря пройдут семинары с Еленой и Ото. Регистрация открыта на сайте в разделе «Семинар».",
        en: "Seminars with Elena and Oto take place on 4, 5 and 6 December. Register on the website in the Seminar section.",
      },
    ],
    tone: "dark",
  },
  {
    slug: "coach-education-program",
    date: "2026-11-24",
    title: {
      ka: "მწვრთნელებისთვის ახალი სასწავლო პროგრამა",
      ru: "Новая учебная программа для тренеров",
      en: "New training programme for coaches",
    },
    category: { ka: "განათლება", ru: "Обучение", en: "Education" },
    excerpt: {
      ka: "ფედერაცია იწყებს მწვრთნელთა კვალიფიკაციის ამაღლების პროგრამას.",
      ru: "Федерация запускает программу повышения квалификации тренеров.",
      en: "The federation is launching a professional development programme for coaches.",
    },
    body: [
      {
        ka: "ფედერაცია იწყებს მწვრთნელთა კვალიფიკაციის ამაღლების პროგრამას.",
        ru: "Федерация запускает программу повышения квалификации тренеров.",
        en: "The federation is launching a professional development programme for coaches.",
      },
    ],
    tone: "rose",
  },
];

export const sortedNews = () => [...news].sort((a, b) => b.date.localeCompare(a.date));
export const getNews = (slug: string) => news.find((n) => n.slug === slug);
