const DIFFICULTIES = ["Easy", "Moderate", "Hard"] as const;

export function quizDifficultyOptions(difficulties: readonly string[]) {
  const present = new Set(difficulties);
  return [
    { label: "All quizzes", value: "all" },
    ...DIFFICULTIES.filter((value) => present.has(value)).map((value) => ({
      label: value,
      value,
    })),
  ];
}

export function quizEmptyMessage(search: string, filter: string, catalogCount: number) {
  if (catalogCount === 0) return "No quizzes are in the course.";
  if (search.trim()) return "No quizzes match this search.";
  return "No quizzes match this filter.";
}
