import type { BingoLine, CellState } from "@/types/arena";

export const BINGO_LINES: BingoLine[] = [
  { id: "R0", label: "LINHA 1", cells: [[0, 0], [0, 1], [0, 2]] },
  { id: "R1", label: "LINHA 2", cells: [[1, 0], [1, 1], [1, 2]] },
  { id: "R2", label: "LINHA 3", cells: [[2, 0], [2, 1], [2, 2]] },
  { id: "C0", label: "COLUNA 1", cells: [[0, 0], [1, 0], [2, 0]] },
  { id: "C1", label: "COLUNA 2", cells: [[0, 1], [1, 1], [2, 1]] },
  { id: "C2", label: "COLUNA 3", cells: [[0, 2], [1, 2], [2, 2]] },
  { id: "D1", label: "DIAGONAL ↘", cells: [[0, 0], [1, 1], [2, 2]] },
  { id: "D2", label: "DIAGONAL ↙", cells: [[0, 2], [1, 1], [2, 0]] },
];

export function getCompletedBingos(grid: CellState[][]): BingoLine[] {
  return BINGO_LINES.filter((line) =>
    line.cells.every(([r, c]) => grid[r]?.[c]?.status === "CORRECT")
  );
}

export function isCellInAnyBingo(
  row: number,
  col: number,
  completedBingos: BingoLine[]
): boolean {
  return completedBingos.some((line) =>
    line.cells.some(([r, c]) => r === row && c === col)
  );
}

export function calculateCellRarityScore(tier1Count: number): number {
  if (tier1Count <= 2) return 100;
  if (tier1Count <= 6) return 75;
  return 50;
}

export function calculateFreeCellScore(
  vctCount: number,
  isVctTier1Player: boolean
): { score: number; isRarePick: boolean } {
  const base = calculateCellRarityScore(vctCount);
  if (isVctTier1Player) return { score: base, isRarePick: false };
  return { score: Math.round(base * 1.2), isRarePick: true };
}

export function getDifficultyLabel(tier1Count: number): {
  label: string;
  color: string;
} {
  if (tier1Count <= 2) return { label: "TIER 1 · RARO", color: "#f59e0b" };
  if (tier1Count <= 6) return { label: "TIER 2 · MÉDIO", color: "#38bdf8" };
  return { label: "TIER 3 · COMUM", color: "#10b981" };
}

export function calculateBingoBonus(grid: CellState[][]): {
  linesBonus: number;
  fullBoardBonus: number;
  totalBonus: number;
  completedLines: BingoLine[];
} {
  const completedLines = getCompletedBingos(grid);
  let linesBonus = 0;
  for (const line of completedLines) {
    linesBonus += line.id.startsWith("D") ? 75 : 50;
  }
  const isFullBoard = grid.flat().filter((c) => c.status === "CORRECT").length === 9;
  const fullBoardBonus = isFullBoard ? 150 : 0;
  return {
    linesBonus,
    fullBoardBonus,
    totalBonus: linesBonus + fullBoardBonus,
    completedLines,
  };
}

export function normalizeText(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}
