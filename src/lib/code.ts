// Code the hero "writes" with particles. Short lines so it stays legible.

export type CodeFile = { name: string; code: string };

export const CODE_FILES: CodeFile[] = [
  {
    name: "JobCard.tsx",
    code: `export function JobCard({ job }) {
  const t = useTranslations("jobs");
  return (
    <article className="card">
      <h3>{job.title}</h3>
      <p>{t("nearby", { km: job.km })}</p>
      <button onClick={respond}>
        {t("respond")}
      </button>
    </article>
  );
}`,
  },
  {
    name: "useNearbyPros.ts",
    code: `// closest pros first
export function useNearbyPros(pos) {
  const [pros, setPros] = useState([]);
  useEffect(() => {
    fetch(\`/api/pros?near=\${pos}\`)
      .then((r) => r.json())
      .then((d) => setPros(sortByKm(d)));
  }, [pos]);
  return pros;
}`,
  },
  {
    name: "page.tsx",
    code: `const locales = ["uz", "ru", "en"];

export default async function Page() {
  const t = await getTranslations();
  return (
    <main>
      <Hero title={t("hero.title")} />
      <PostJobForm />
    </main>
  );
}`,
  },
];

const KW = new Set([
  "import", "from", "export", "function", "const", "let", "return", "async", "await",
  "default", "new", "useEffect", "useState", "if", "else",
]);

// syntax colours as RGB 0..1
export const CODE_COLORS: Record<string, [number, number, number]> = {
  plain: [0.88, 0.87, 0.95],
  kw: [0.78, 0.57, 0.98],
  str: [0.55, 0.96, 0.74],
  com: [0.48, 0.48, 0.62],
  tag: [1.0, 0.45, 0.85],
  num: [0.97, 0.7, 0.42],
  fn: [0.42, 0.8, 1.0],
  type: [1.0, 0.83, 0.47],
  punc: [0.62, 0.62, 0.75],
};

/** One colour class per character of the source. */
export function colorize(code: string): string[] {
  const re =
    /(\/\/[^\n]*)|(`(?:\\.|[^`])*`|"(?:\\.|[^"])*")|(<\/?[A-Za-z][\w.]*|\/?>)|(\b\d+\b)|([A-Za-z_$][\w$]*)(?=\s*\()|([A-Za-z_$][\w$]*)|(\s+)|(.)/g;
  const out: string[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(code))) {
    const [all, com, str, tag, num, call, word] = m;
    let cls = "plain";
    if (com) cls = "com";
    else if (str) cls = "str";
    else if (tag) cls = "tag";
    else if (num) cls = "num";
    else if (call) cls = KW.has(call) ? "kw" : "fn";
    else if (word) cls = KW.has(word) ? "kw" : /^[A-Z]/.test(word) ? "type" : "plain";
    else if (/[{}()[\]]/.test(all)) cls = "punc";
    for (let i = 0; i < all.length; i++) out.push(cls);
  }
  return out;
}
