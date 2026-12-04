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

export function calculateCellRarityScore(validCount: number): number {
  if (validCount <= 1) return 100;
  if (validCount === 2) return 94;
  if (validCount <= 4) return 84;
  if (validCount <= 8) return 72;
  if (validCount <= 14) return 58;
  return Math.max(25, Math.round(65 - validCount * 1.1));
}

export function getDifficultyLabel(validCount: number): {
  label: string;
  color: string;
} {
  if (validCount === 1) return { label: "UNICÓRNIO", color: "#f59e0b" };
  if (validCount <= 3) return { label: "DIFÍCIL", color: "#ff4655" };
  if (validCount <= 7) return { label: "MÉDIO", color: "#38bdf8" };
  return { label: "ACESSÍVEL", color: "#10b981" };
}

export function normalizeText(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}
