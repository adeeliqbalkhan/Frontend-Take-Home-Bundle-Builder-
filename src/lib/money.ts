/**
 * Money helpers. Arithmetic is done in integer cents to avoid floating point drift
 * (e.g. 0.1 + 0.2), and values are converted back to major units for display.
 */

export const toCents = (amount: number): number => Math.round(amount * 100);
export const fromCents = (cents: number): number => cents / 100;

const formatterCache = new Map<string, Intl.NumberFormat>();

const getFormatter = (locale: string, currency: string): Intl.NumberFormat => {
  const cacheKey = `${locale}|${currency}`;
  let formatter = formatterCache.get(cacheKey);
  if (!formatter) {
    formatter = new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    formatterCache.set(cacheKey, formatter);
  }
  return formatter;
};

export interface FormatMoneyOptions {
  locale?: string;
  currency?: string;
  suffix?: string;
}

export const formatMoney = (
  amount: number,
  { locale = 'en-US', currency = 'USD', suffix = '' }: FormatMoneyOptions = {},
): string => `${getFormatter(locale, currency).format(amount)}${suffix}`;

/** Percentage saved between a compare-at price and the active price, rounded down. */
export const discountPercent = (price: number, compareAtPrice?: number): number => {
  if (!compareAtPrice || compareAtPrice <= 0 || price >= compareAtPrice) return 0;
  return Math.floor((1 - price / compareAtPrice) * 100);
};
