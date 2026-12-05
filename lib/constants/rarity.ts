export interface Rarity {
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