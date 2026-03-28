export function syncCounters(
  elements: {
    totalErrors: HTMLParagraphElement;
    totalRequests: HTMLParagraphElement;
  },
  counts: {
    totalErrorCount: number;
    totalRequestCount: number;
  },
): void {
  elements.totalRequests.textContent = formatMetricCount(
    counts.totalRequestCount,
    "No fresh bad ideas",
    "fresh bad idea",
    "fresh bad ideas",
  );
  elements.totalErrors.textContent = formatMetricCount(
    counts.totalErrorCount,
    "Zero board-level incidents",
    "board-level incident",
    "board-level incidents",
  );
}

function formatMetricCount(
  count: number,
  zeroCopy: string,
  singular: string,
  plural: string,
): string {
  if (count === 0) {
    return zeroCopy;
  }

  return `${count} ${count === 1 ? singular : plural}`;
}
