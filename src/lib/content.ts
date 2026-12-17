export type Lang = "uz" | "ru" | "en";
export const LANGS: Lang[] = ["uz", "ru", "en"];

export const contact = {
  email: "abdulloh080214@gmail.com",
  phone: "+998 99 830 38 23",
  phoneHref: "tel:+998998303823",
  telegram: "@Gofurjonov_A11",
  telegramHref: "https://t.me/Gofurjonov_A11",
  github: "https://github.com/abdulloh080214-del",
  linkedin: "https://www.linkedin.com/in/abdulloh-undefined-84609b457",
  cv: "/Abdulloh-Gofurjonov-CV.pdf",
};

const uz = {
  nav: { work: "Loyiha", skills: "Ko’nikmalar", path: "Tajriba", contact: "Aloqa", cv: "CV yuklab olish" },
  hero: {
    first: "Abdulloh",
    last: "G’ofurjonov",
    role: "Frontend dasturchi. React, Next.js va TypeScript’da tez, toza va ko’p tilli web ilovalar yarataman.",
    now: "Hozir Nexvult’da Software Engineer",
    place: "Toshkent, O’zbekiston",
    ctaWork: "Loyihalarni ko’rish",
    ctaContact: "Bog’lanish",
    scroll: "Pastga suring",
  },
  about: {
    label: "Men haqimda",
    text: "1,5 yildan beri React, Next.js va TypeScript bilan web ilovalar yaratyapman. Ustamiz marketplace’ini g’oyadan ishga tushirishgacha yolg’iz o’zim qurdim: u mahalliy ustani taxminan ikki daqiqada topib beradi. Claude Code yordamida funksiyalarni tez yetkazaman va Node.js bilan full-stack tomonga o’syapman.",
  },
  work: {
    title: "Asosiy loyiha",
    intro: "Real foydalanuvchilar uchun ishlayapti. Namoyish platforma qanday ishlashini ko’rsatadi.",
    demo: "Interaktiv namoyish",
    replay: "Qayta ko’rish",
    visit: "Saytni ochish",
    role: "Mening rolim",
    stack: "Texnologiyalar",
  },
  ustamiz: {
    kind: "Mahalliy ustalarni topish platformasi",
    desc: "Mijoz ish e’lon qiladi, yaqin atrofdagi elektrik, santexnik va boshqa ustalar uni ko’rib javob beradi. Platformani boshidan oxirigacha yolg’iz o’zim loyihalab, yaratdim.",
    role: "Yagona dasturchi: dizayn, frontend, onboarding",
    facts: [
      { big: "~2 daq", small: "usta topilishigacha" },
      { big: "3 til", small: "o’zbek, rus, ingliz" },
      { big: "0%", small: "komissiya, ish narxidan foiz olinmaydi" },
    ],
    stack: ["Next.js", "i18n: uz / ru / en", "Qadamma-qadam onboarding"],
  },
  skills: {
    title: "Ishlatadigan vositalarim",
    groups: [
      { name: "Tillar", items: ["JavaScript (ES6+)", "TypeScript", "HTML5", "CSS3"] },
      { name: "Frontend", items: ["React (Hooks)", "Next.js", "Tailwind CSS"] },
      { name: "Backend asoslari", items: ["Node.js", "Express", "REST API"] },
      { name: "Ma’lumotlar bazalari", items: ["PostgreSQL", "MongoDB"] },
      { name: "Vositalar va deploy", items: ["Git", "GitHub", "Render", "Neon", "ImageKit"] },
      { name: "AI vositalari", items: ["Claude", "Claude Code"] },
    ],
  },
  path: {
    title: "Tajriba va ta’lim",
    items: [
      {
        when: "2026-yil dekabr – hozir",
        what: "Software Engineer",
        where: "Nexvult, Toshkent",
        note: "React, Next.js va TypeScript’da web ilovalar ishlab chiqaman.",
      },
      {
        when: "2026 – hozir",
        what: "Frilans frontend dasturchi",
        where: "Masofaviy",
        note: "Mijozlar va o’z mahsulotlarim, jumladan Ustamiz uchun web ilovalar yaratib, ishga tushiraman.",
      },
      {
        when: "2025-yil may – 2026-yil sentabr",
        what: "Frontend dasturlash kursi",
        where: "Mars IT School, Toshkent",
        note: "Frontend dasturlash bo’yicha 16 oylik kurs.",
      },
    ],
    langs: "Tillar: o’zbek (ona tili), ingliz (boshlang’ich)",
  },
  contact: {
    title: "Keling, birga nimadir quramiz.",
    sub: "Frontend lavozimlari va frilans loyihalar uchun ochiqman. Eng tezi Telegram yoki email.",
    copy: "Nusxa olish",
    copied: "Nusxa olindi",
    phone: "Telefon",
  },
  footer: {
    made: "Toshkentda yaratildi",
    pattern: "Ortdagi 3D sahna Three.js’da brauzeringizda real vaqtda chiziladi. Sichqonchani qimirlating yoki ekranni bosing.",
    top: "Yuqoriga",
  },
};

export type Dict = typeof uz;

const en: Dict = {
  nav: { work: "Work", skills: "Skills", path: "Experience", contact: "Contact", cv: "Download CV" },
  hero: {
    first: "Abdulloh",
    last: "Gofurjonov",
    role: "Frontend developer. I build fast, clean, multilingual web apps with React, Next.js and TypeScript.",
    now: "Now a Software Engineer at Nexvult",
    place: "Tashkent, Uzbekistan",
    ctaWork: "See the work",
    ctaContact: "Get in touch",
    scroll: "Scroll",
  },
  about: {
    label: "About",
    text: "For 1.5 years I’ve been building web apps with React, Next.js and TypeScript. I took Ustamiz from idea to launch on my own: a marketplace that finds a local tradesperson in about two minutes. I ship features fast with Claude Code and I’m growing toward full-stack with Node.js.",
  },
  work: {
    title: "Featured project",
    intro: "Live for real users. The demo shows how it works.",
    demo: "Interactive demo",
    replay: "Replay",
    visit: "Visit site",
    role: "My role",
    stack: "Stack",
  },
  ustamiz: {
    kind: "Local tradespeople marketplace",
    desc: "A customer posts a job, and nearby electricians, plumbers and other pros see it and respond. I designed and built the whole platform as the sole developer.",
    role: "Sole developer: design, frontend, onboarding",
    facts: [
      { big: "~2 min", small: "to find a pro" },
      { big: "3 langs", small: "Uzbek, Russian, English" },
      { big: "0%", small: "commission on the job price" },
    ],
    stack: ["Next.js", "i18n: uz / ru / en", "Guided onboarding"],
  },
  skills: {
    title: "What I work with",
    groups: [
      { name: "Languages", items: ["JavaScript (ES6+)", "TypeScript", "HTML5", "CSS3"] },
      { name: "Frontend", items: ["React (Hooks)", "Next.js", "Tailwind CSS"] },
      { name: "Backend basics", items: ["Node.js", "Express", "REST APIs"] },
      { name: "Databases", items: ["PostgreSQL", "MongoDB"] },
      { name: "Tools & deploy", items: ["Git", "GitHub", "Render", "Neon", "ImageKit"] },
      { name: "AI tools", items: ["Claude", "Claude Code"] },
    ],
  },
  path: {
    title: "Experience & education",
    items: [
      {
        when: "Dec 2026 – now",
        what: "Software Engineer",
        where: "Nexvult, Tashkent",
        note: "I develop web applications with React, Next.js and TypeScript.",
      },
      {
        when: "2026 – now",
        what: "Freelance frontend developer",
        where: "Remote",
        note: "I build and launch web apps for clients and for my own products, including Ustamiz.",
      },
      {
        when: "May 2025 – Sep 2026",
        what: "Frontend development course",
        where: "Mars IT School, Tashkent",
        note: "A 16-month frontend development programme.",
      },
    ],
    langs: "Languages: Uzbek (native), English (basic)",
  },
  contact: {
    title: "Let’s build something together.",
    sub: "Open to frontend roles and freelance projects. Telegram or email is the fastest way to reach me.",
    copy: "Copy",
    copied: "Copied",
    phone: "Phone",
  },
  footer: {
    made: "Made in Tashkent",
    pattern: "The 3D scene behind this page is rendered live in your browser with Three.js. Move your mouse or click anywhere.",
    top: "Back to top",
  },
};

const ru: Dict = {
  nav: { work: "Проект", skills: "Навыки", path: "Опыт", contact: "Контакты", cv: "Скачать CV" },
  hero: {
    first: "Abdulloh",
    last: "Gofurjonov",
    role: "Frontend-разработчик. Создаю быстрые, аккуратные и многоязычные веб-приложения на React, Next.js и TypeScript.",
    now: "Сейчас Software Engineer в Nexvult",
    place: "Ташкент, Узбекистан",
    ctaWork: "Смотреть работы",
    ctaContact: "Связаться",
    scroll: "Листайте вниз",
  },
  about: {
    label: "Обо мне",
    text: "Уже 1,5 года я создаю веб-приложения на React, Next.js и TypeScript. В одиночку провёл маркетплейс Ustamiz от идеи до запуска: он находит мастера поблизости примерно за две минуты. С помощью Claude Code быстро довожу функции до продакшена и расту в сторону full-stack с Node.js.",
  },
  work: {
    title: "Главный проект",
    intro: "Работает для реальных пользователей. Демо показывает, как устроена платформа.",
    demo: "Интерактивное демо",
    replay: "Повторить",
    visit: "Открыть сайт",
    role: "Моя роль",
    stack: "Технологии",
  },
  ustamiz: {
    kind: "Платформа для поиска мастеров рядом",
    desc: "Клиент публикует заказ, а электрики, сантехники и другие мастера поблизости видят его и откликаются. Я спроектировал и разработал всю платформу сам.",
    role: "Единственный разработчик: дизайн, фронтенд, онбординг",
    facts: [
      { big: "~2 мин", small: "до найденного мастера" },
      { big: "3 языка", small: "узбекский, русский, английский" },
      { big: "0%", small: "комиссии с цены заказа" },
    ],
    stack: ["Next.js", "i18n: uz / ru / en", "Пошаговый онбординг"],
  },
  skills: {
    title: "Чем я работаю",
    groups: [
      { name: "Языки", items: ["JavaScript (ES6+)", "TypeScript", "HTML5", "CSS3"] },
      { name: "Фронтенд", items: ["React (Hooks)", "Next.js", "Tailwind CSS"] },
      { name: "Основы бэкенда", items: ["Node.js", "Express", "REST API"] },
      { name: "Базы данных", items: ["PostgreSQL", "MongoDB"] },
      { name: "Инструменты и деплой", items: ["Git", "GitHub", "Render", "Neon", "ImageKit"] },
      { name: "AI-инструменты", items: ["Claude", "Claude Code"] },
    ],
  },
  path: {
    title: "Опыт и обучение",
    items: [
      {
        when: "Декабрь 2026 – сейчас",
        what: "Software Engineer",
        where: "Nexvult, Ташкент",
        note: "Разрабатываю веб-приложения на React, Next.js и TypeScript.",
      },
      {
        when: "2026 – сейчас",
        what: "Фриланс frontend-разработчик",
        where: "Удалённо",
        note: "Создаю и запускаю веб-приложения для клиентов и собственных продуктов, включая Ustamiz.",
      },
      {
        when: "Май 2025 – сентябрь 2026",
        what: "Курс frontend-разработки",
        where: "Mars IT School, Ташкент",
        note: "16-месячная программа по frontend-разработке.",
      },
    ],
    langs: "Языки: узбекский (родной), английский (начальный)",
  },
  contact: {
    title: "Давайте создадим что-то вместе.",
    sub: "Открыт к позициям frontend-разработчика и фриланс-проектам. Быстрее всего — Telegram или email.",
    copy: "Копировать",
    copied: "Скопировано",
    phone: "Телефон",
  },
  footer: {
    made: "Сделано в Ташкенте",
    pattern: "3D-сцена на фоне рендерится в вашем браузере в реальном времени на Three.js. Подвигайте мышкой или кликните.",
    top: "Наверх",
  },
};

export const dict: Record<Lang, Dict> = { uz, ru, en };
