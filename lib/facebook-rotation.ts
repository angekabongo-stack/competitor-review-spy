/**
 * Indexes for the next Mon/Wed/Fri batch.
 * One pass only: once the last pool email has been scheduled, this returns [].
 * It does not wrap. Already queued rows are left for the daily sender.
 */
export function rotationEmailIndexes(
  lastScheduledIndex: number | null | undefined,
  slotCount: number,
  poolLength: number,
): number[] {
  if (slotCount <= 0 || poolLength <= 0) return [];
  const start = (lastScheduledIndex ?? -1) + 1;
  if (start >= poolLength) return [];
  const count = Math.min(slotCount, poolLength - start);
  const indexes: number[] = [];
  for (let i = 0; i < count; i++) indexes.push(start + i);
  return indexes;
}

export function rotationPassComplete(lastIndex: number, poolLength: number): boolean {
  return poolLength > 0 && lastIndex >= poolLength - 1;
}
