export const LIBRARY_PAGE_SIZE = 40;

export const TYPE_LABELS: Record<string, string> = {
  GAME: "Game",
  MOVIE: "Movie",
  SERIES: "Series",
  BOOK: "Book",
  MUSIC: "Music artist",
  MANGA: "Manga",
};

export const grades = [
  { label: "G", min: 0, max: 19 },
  { label: "F", min: 20, max: 39 },
  { label: "E", min: 40, max: 54 },
  { label: "D", min: 55, max: 64 },
  { label: "C", min: 65, max: 74 },
  { label: "B", min: 75, max: 79 },
  { label: "B+", min: 80, max: 82 },
  { label: "A", min: 83, max: 85 },
  { label: "A+", min: 86, max: 89 },
  { label: "S", min: 90, max: 93 },
  { label: "S+", min: 94, max: 97 },
  { label: "SSS", min: 98, max: 100 },
];

export function getGrade(score: number | null) {
  if (score === null) return null;

  return (
    grades.find((grade) => score >= grade.min && score <= grade.max)?.label ??
    null
  );
}

export function getScoreFromGrade(label: string) {
  return grades.find((grade) => grade.label === label)?.min ?? null;
}

interface Rarity {
  tier: number;
  frame: string;
  glow: string;
  foil: number;
  sparkles: boolean;
  animated: boolean;
}

const tiers: Rarity[] = [
  {
    tier: 0,
    frame: "linear-gradient(135deg, #34324a, #1f1e2e)",
    glow: "rgba(60, 58, 90, 0.4)",
    foil: 0,
    sparkles: false,
    animated: false,
  },
  {
    tier: 1,
    frame: "linear-gradient(135deg, #8d8ba3, #3a3850)",
    glow: "rgba(141, 139, 163, 0.35)",
    foil: 0,
    sparkles: false,
    animated: false,
  },
  {
    tier: 2,
    frame: "linear-gradient(135deg, var(--aurora-teal), #24565e)",
    glow: "rgba(78, 205, 196, 0.4)",
    foil: 0,
    sparkles: false,
    animated: false,
  },
  {
    tier: 3,
    frame: "linear-gradient(135deg, var(--aurora-lilac), var(--aurora-indigo))",
    glow: "rgba(155, 140, 240, 0.5)",
    foil: 0.35,
    sparkles: false,
    animated: false,
  },
  {
    tier: 4,
    frame:
      "linear-gradient(135deg, var(--aurora-ice), var(--aurora-lilac) 50%, var(--aurora-coral))",
    glow: "rgba(200, 160, 240, 0.55)",
    foil: 0.5,
    sparkles: false,
    animated: false,
  },
  {
    tier: 5,
    frame:
      "linear-gradient(135deg, var(--aurora-amber), var(--aurora-ice) 35%, var(--aurora-lilac) 70%, var(--aurora-coral))",
    glow: "rgba(245, 195, 106, 0.55)",
    foil: 0.65,
    sparkles: true,
    animated: false,
  },
  {
    tier: 6,
    frame:
      "linear-gradient(115deg, var(--aurora-amber), var(--aurora-ice), var(--aurora-lilac), var(--aurora-coral), var(--aurora-teal), var(--aurora-amber))",
    glow: "rgba(200, 234, 248, 0.65)",
    foil: 0.8,
    sparkles: true,
    animated: true,
  },
];

const tierByGrade: Record<string, number> = {
  G: 1,
  F: 1,
  E: 1,
  D: 2,
  C: 2,
  B: 3,
  "B+": 3,
  A: 4,
  "A+": 4,
  S: 5,
  "S+": 5,
  SSS: 6,
};

export function getRarity(grade: string | null): Rarity {
  if (!grade) return tiers[0];

  return tiers[tierByGrade[grade] ?? 1];
}