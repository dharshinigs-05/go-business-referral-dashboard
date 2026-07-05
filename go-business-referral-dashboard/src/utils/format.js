/**
 * Converts an ISO date string (YYYY-MM-DD) to the display format YYYY/MM/DD.
 * Falls back to returning the original value if it doesn't look like an
 * ISO date.
 */
export function formatDate(isoDate) {
  if (!isoDate) return "";
  const match = String(isoDate).match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return String(isoDate);
  const [, year, month, day] = match;
  return `${year}/${month}/${day}`;
}

/**
 * Formats a number as USD currency with no decimal digits, en-US style,
 * e.g. 1234 -> "$1,234".
 */
export function formatCurrency(amount) {
  const value = Number(amount);
  const safeValue = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(safeValue);
}
