function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function calculateReadingProgress(
  scrollTop: number,
  scrollHeight: number,
  viewportHeight: number,
): number {
  const scrollableDistance = Math.max(0, scrollHeight - viewportHeight);
  if (scrollableDistance === 0) {
    return 0;
  }

  return clamp(scrollTop / scrollableDistance, 0, 1);
}

export function progressToScrollTop(
  progress: number,
  scrollHeight: number,
  viewportHeight: number,
): number {
  const scrollableDistance = Math.max(0, scrollHeight - viewportHeight);
  return clamp(progress, 0, 1) * scrollableDistance;
}
