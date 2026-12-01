import { cx } from "@/lib/ui-variants";

// Оригінальні SVG-обкладинки замість фото (ліцензій немає, нічого не завантажується).
// Колір і малюнок залежать від теми курсу та від seed (id), тож один курс завжди виглядає однаково.

type Palette = { bg1: string; bg2: string; accent: string; ink: string };
const PALETTES: Palette[] = [
  { bg1: "#e8f2ff", bg2: "#c7dcff", accent: "#2356d8", ink: "#ffffff" },
  { bg1: "#e6f4ef", bg2: "#bfe5d8", accent: "#1f7a60", ink: "#ffffff" },
  { bg1: "#fbf3e2", bg2: "#f3dfae", accent: "#b88322", ink: "#ffffff" },
  { bg1: "#efeafd", bg2: "#d6c9fa", accent: "#6a4bd8", ink: "#ffffff" },
  { bg1: "#fdeceb", bg2: "#f8cbc6", accent: "#d9534f", ink: "#ffffff" },
  { bg1: "#e3e9f3", bg2: "#b9c7e0", accent: "#152b4a", ink: "#ffffff" },
];

export type ArtKind = "code" | "data" | "ai" | "business" | "english" | "growth" | "education" | "marketing" | "book";

const KEYWORDS: [RegExp, ArtKind][] = [
  [/program|\bit\b|code|develop|javascript|python|react/i, "code"],
  [/data|analy|pandas|statistic/i, "data"],
  [/artificial|\bai\b|machine|neural/i, "ai"],
  [/business|management|project|strategy|agile|career|professional/i, "business"],
  [/english|language|speak/i, "english"],
  [/personal|growth|time|productiv/i, "growth"],
  [/educat|teach|learn|method/i, "education"],
  [/market|brand|digital|seo/i, "marketing"],
];

function hash(text: string): number {
  let h = 5381;
  for (let i = 0; i < text.length; i += 1) h = ((h << 5) + h + text.charCodeAt(i)) >>> 0;
  return h;
}

export function pickArtKind(category: string | undefined, seed: string): ArtKind {
  const found = KEYWORDS.find(([pattern]) => pattern.test(category ?? ""));
  if (found) return found[1];
  return (["book", "growth", "education"] as ArtKind[])[hash(seed) % 3];
}

function Motif({ kind, p }: { kind: ArtKind; p: Palette }) {
  const stroke = { stroke: p.ink, strokeWidth: 10, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, fill: "none" };
  const card = { fill: p.ink, opacity: 0.95 };
  switch (kind) {
    case "code":
      return (
        <g>
          <rect x="120" y="62" width="160" height="116" rx="16" fill={p.accent} />
          <circle cx="140" cy="82" r="5" fill={p.ink} opacity="0.7" />
          <circle cx="158" cy="82" r="5" fill={p.ink} opacity="0.5" />
          <path d="M170 118l-22 20 22 20" {...stroke} />
          <path d="M230 118l22 20-22 20" {...stroke} />
          <path d="M208 108l-16 60" {...stroke} strokeWidth={8} opacity="0.8" />
        </g>
      );
    case "data":
      return (
        <g>
          <rect x="110" y="56" width="180" height="128" rx="16" fill={p.ink} opacity="0.95" />
          {[0, 1, 2, 3, 4].map((i) => (
            <rect key={i} x={130 + i * 32} y={158 - (28 + i * 18)} width="20" height={28 + i * 18} rx="6" fill={p.accent} opacity={0.45 + i * 0.13} />
          ))}
          <path d="M132 120l34-14 30 8 36-28 30-8" stroke={p.accent} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </g>
      );
    case "ai":
      return (
        <g>
          {[[150, 80, 200, 120], [150, 160, 200, 120], [250, 80, 200, 120], [250, 160, 200, 120], [150, 80, 250, 80], [150, 160, 250, 160]].map(([x1, y1, x2, y2], i) => (
            <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={p.accent} strokeWidth="4" opacity="0.7" />
          ))}
          {[[150, 80], [150, 160], [250, 80], [250, 160]].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r="16" fill={p.ink} stroke={p.accent} strokeWidth="6" />
          ))}
          <circle cx="200" cy="120" r="26" fill={p.accent} />
          <path d="M190 120l8 8 14-16" {...stroke} strokeWidth={6} />
        </g>
      );
    case "business":
      return (
        <g>
          <rect x="110" y="140" width="52" height="40" rx="8" fill={p.accent} opacity="0.55" />
          <rect x="174" y="108" width="52" height="72" rx="8" fill={p.accent} opacity="0.78" />
          <rect x="238" y="72" width="52" height="108" rx="8" fill={p.accent} />
          <path d="M120 120l60-34 50-12 40-26" {...stroke} stroke={p.ink} strokeWidth={6} />
          <circle cx="270" cy="48" r="9" fill={p.ink} />
        </g>
      );
    case "english":
      return (
        <g>
          <path d="M112 66h128a14 14 0 0 1 14 14v52a14 14 0 0 1-14 14h-76l-26 22v-22h-26a14 14 0 0 1-14-14V80a14 14 0 0 1 14-14z" fill={p.accent} />
          <path d="M138 96h76M138 118h50" {...stroke} strokeWidth={7} />
          <path d="M260 120h28a14 14 0 0 1 14 14v34a14 14 0 0 1-14 14h-10v18l-22-18h-26" fill={p.ink} opacity="0.95" />
          <circle cx="262" cy="150" r="5" fill={p.accent} />
          <circle cx="280" cy="150" r="5" fill={p.accent} />
        </g>
      );
    case "growth":
      return (
        <g>
          <circle cx="200" cy="132" r="62" fill={p.ink} opacity="0.55" />
          <circle cx="200" cy="132" r="42" fill={p.ink} opacity="0.8" />
          <circle cx="200" cy="132" r="22" fill={p.accent} />
          <path d="M200 70V44M158 88l-18-18M242 88l18-18M138 132h-26M262 132h26" {...stroke} strokeWidth={8} stroke={p.accent} />
          <path d="M120 196c40-26 120-26 160 0" {...stroke} strokeWidth={8} stroke={p.accent} opacity="0.6" />
        </g>
      );
    case "education":
      return (
        <g>
          <path d="M200 58l96 40-96 40-96-40z" fill={p.accent} />
          <path d="M146 124v38c0 10 24 22 54 22s54-12 54-22v-38l-54 22z" fill={p.ink} opacity="0.95" />
          <path d="M296 98v52" {...stroke} stroke={p.accent} strokeWidth={6} />
          <circle cx="296" cy="156" r="8" fill={p.accent} />
        </g>
      );
    case "marketing":
      return (
        <g>
          <path d="M120 112l110-48v128l-110-48z" fill={p.accent} />
          <rect x="104" y="104" width="30" height="48" rx="8" fill={p.ink} opacity="0.95" />
          <path d="M246 98c20 10 20 40 0 50M266 82c34 18 34 66 0 84" {...stroke} stroke={p.accent} strokeWidth={8} opacity="0.75" />
        </g>
      );
    default:
      return (
        <g>
          <path d="M200 72c-26-16-64-16-90-4v112c26-12 64-12 90 4z" {...card} />
          <path d="M200 72c26-16 64-16 90-4v112c-26-12-64-12-90 4z" fill={p.ink} opacity="0.78" />
          <path d="M200 72v112" stroke={p.accent} strokeWidth="6" />
          <path d="M128 100c18-4 36-3 54 4M128 124c18-4 36-3 54 4M218 104c18-7 36-8 54-4M218 128c18-7 36-8 54-4" stroke={p.accent} strokeWidth="5" strokeLinecap="round" opacity="0.6" />
          <path d="M290 54l5 12 12 5-12 5-5 12-5-12-12-5 12-5z" fill={p.accent} />
        </g>
      );
  }
}

/** Декоративна обкладинка: заповнює батьківський блок, текст не містить (родич завжди має заголовок). */
export function CourseArt({ seed, category, kind: forcedKind, className }: { seed: string; category?: string; kind?: ArtKind; className?: string }) {
  const h = hash(seed);
  const kind = forcedKind ?? pickArtKind(category, seed);
  const p = PALETTES[(KIND_PALETTE[kind] ?? h) % PALETTES.length];
  const id = `art-${h.toString(36)}`;
  return (
    <svg aria-hidden="true" className={cx("size-full", className)} focusable="false" preserveAspectRatio="xMidYMid slice" viewBox="0 0 400 240">
      <defs>
        <linearGradient id={id} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor={p.bg1} />
          <stop offset="1" stopColor={p.bg2} />
        </linearGradient>
      </defs>
      <rect fill={`url(#${id})`} height="240" width="400" />
      <circle cx={60 + (h % 80)} cy={50 + (h % 40)} fill={p.accent} opacity="0.12" r="92" />
      <circle cx={330 - (h % 60)} cy={200 - (h % 30)} fill={p.accent} opacity="0.16" r="74" />
      <circle cx="372" cy="36" fill={p.ink} opacity="0.7" r="9" />
      <circle cx="34" cy="204" fill={p.ink} opacity="0.7" r="6" />
      <Motif kind={kind} p={p} />
    </svg>
  );
}

// Тема визначає палітру (IT завжди синій, дані зелені тощо), щоб сайт виглядав послідовно.
const KIND_PALETTE: Record<ArtKind, number> = { code: 0, data: 1, ai: 3, business: 5, english: 4, growth: 2, education: 3, marketing: 4, book: 0 };
