import type { AppState } from "../domain/types";

export function createStateExport(state: AppState, now = new Date()): string {
  return JSON.stringify(
    {
      application: "ReadLoop",
      exportedAt: now.toISOString(),
      data: state,
    },
    null,
    2,
  );
}

export function downloadStateExport(state: AppState): void {
  const blob = new Blob([createStateExport(state)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `readloop-data-${new Date().toISOString().slice(0, 10)}.json`;
  anchor.click();
  URL.revokeObjectURL(url);
}
