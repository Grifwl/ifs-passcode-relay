/** Rows D1's free plan lets the whole Cloudflare account read per UTC day. */
export const DAILY_ROWS_READ_LIMIT = 5_000_000;

/** Rows D1's free plan lets the whole Cloudflare account write per UTC day. */
export const DAILY_ROWS_WRITTEN_LIMIT = 100_000;

/** Percentage of either limit at which the operator is warned. */
export const USAGE_ALERT_PERCENT = 50;

/** Database rows used, either by one request or over a whole day. */
export interface DatabaseUsage {
  rowsRead: number;
  rowsWritten: number;
}

/** Expresses a day's usage as whole percentages of the free plan's limits. */
export function usagePercentages(usage: DatabaseUsage): { reads: number; writes: number } {
  return {
    reads: Math.floor((usage.rowsRead / DAILY_ROWS_READ_LIMIT) * 100),
    writes: Math.floor((usage.rowsWritten / DAILY_ROWS_WRITTEN_LIMIT) * 100),
  };
}

/** Whether a day's usage is high enough to warn the operator. */
export function shouldAlertUsage(usage: DatabaseUsage): boolean {
  const { reads, writes } = usagePercentages(usage);
  return reads >= USAGE_ALERT_PERCENT || writes >= USAGE_ALERT_PERCENT;
}
