// Turns a "US-equivalent" price into what it would plausibly cost locally,
// then rounds it the way prices are actually written there
// (¥1,280 not ¥1,283.47; Rs 1,450 not Rs 1,447; 12,50 € not 12,47 €).

const ROUND = {
  USD: (v) => Math.max(1, Math.round(v * 2) / 2) - (v > 8 ? 0.05 : 0), // 14.95, 7.50
  GBP: (v) => Math.max(1, Math.round(v * 2) / 2),
  EUR: (v) => Math.max(1, Math.round(v * 2) / 2) - (v > 6 && Math.round(v) % 3 === 0 ? 0.1 : 0), // 12,50 / 8,90
  JPY: (v) => Math.max(100, Math.round(v / 10) * 10),
  KRW: (v) => Math.max(1000, Math.round(v / 500) * 500),
  CNY: (v) => Math.max(5, Math.round(v)),
  MXN: (v) => Math.max(10, Math.round(v / 5) * 5),
  BRL: (v) => Math.max(5, Math.round(v * 10) / 10 - (v > 10 ? 0.1 : 0)),
  INR: (v) => Math.max(20, Math.round(v / 10) * 10),
  PKR: (v) => Math.max(50, Math.round(v / 10) * 10),
  EGP: (v) => Math.max(10, Math.round(v / 5) * 5),
  NGN: (v) => Math.max(200, Math.round(v / 50) * 50),
  TRY: (v) => Math.max(10, Math.round(v / 5) * 5)
};

const FORMAT_LOCALE = { 'en-PK': 'en-PK', 'en-NG': 'en-NG', 'ar-EG': 'ar-EG' };

export function localPrice(usd, loc, { applyPriceLevel = true } = {}) {
  const raw = usd * (applyPriceLevel ? loc.priceLevel : 1) * loc.fx;
  const round = ROUND[loc.currency] || ((v) => Math.round(v * 100) / 100);
  return Number(round(raw).toFixed(2));
}

export function formatMoney(amount, loc) {
  const zeroDecimals = ['JPY', 'KRW', 'PKR', 'INR', 'NGN', 'EGP', 'TRY', 'CNY', 'MXN'].includes(loc.currency) && Number.isInteger(amount);
  try {
    return new Intl.NumberFormat(FORMAT_LOCALE[loc.code] || loc.code, {
      style: 'currency', currency: loc.currency,
      minimumFractionDigits: zeroDecimals ? 0 : 2, maximumFractionDigits: zeroDecimals ? 0 : 2
    }).format(amount);
  } catch {
    return `${loc.currency} ${amount}`;
  }
}

export function money(usd, loc, opts) {
  const amount = localPrice(usd, loc, opts);
  return { amount, currency: loc.currency, formatted: formatMoney(amount, loc) };
}
