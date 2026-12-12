export const range = (start: number, end: number): number[] => Array.from({ length: Math.max(end - start, 0) }, (_, i) => start + i);
