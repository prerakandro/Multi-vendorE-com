/** Money is stored as integer minor units (paise/cents). Format for display. */
export function formatMoney(minor: number, currency = "INR", locale = "en-IN") {
  return new Intl.NumberFormat(locale, { style: "currency", currency }).format(minor / 100);
}

/** Platform commission on an item's line total, in minor units (rounded down). */
export function commissionMinor(lineTotalMinor: number, rate: number) {
  return Math.floor(lineTotalMinor * rate);
}
