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