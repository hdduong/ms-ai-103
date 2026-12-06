export function regularSetCount(sets: { id: string }[]): number {
  return sets.filter((set) => set.id !== "case-studies").length;
}
