import { createRng } from './rng.js';
import { LOCALES, LOCALE_CODES, getLocale } from './data/locales.js';
import { CUISINES, CUISINE_CODES } from './data/cuisines.js';
import { AIRPORTS } from './data/aviation.js';
import { person, peopleRows } from './gen/people.js';
import { menu, menuRows } from './gen/menu.js';
import { itinerary, flightRows } from './gen/flights.js';
import { labReport, labRows, PANELS, PROFILES } from './gen/labs.js';

export const NOTICE = 'SYNTHETIC SAMPLE DATA — every person, phone number, address, restaurant, booking and lab result here is randomly generated and fictional. It is designed to look realistic for mockups and testing; it does not describe real people, places, flights or patients.';

export const DOMAINS = {
  people: {
    label: 'People & contacts',
    one: (r, o) => person(r, o),
    rows: (list) => peopleRows(list),
    options: ['locale', 'sex', 'safeEmails']
  },
  menu: {
    label: 'Restaurant menus',
    one: (r, o) => menu(r, o),
    rows: (list) => list.flatMap(menuRows),
    options: ['locale', 'cuisine', 'itemsPerSection']
  },
  flights: {
    label: 'Flight itineraries',
    one: (r, o) => itinerary(r, o),
    rows: (list) => flightRows(list),
    options: ['locale', 'from', 'to', 'date', 'cabin']
  },
  labs: {
    label: 'Medical lab panels',
    one: (r, o) => labReport(r, o),
    rows: (list) => list.flatMap(labRows),
    options: ['locale', 'panels', 'profile', 'units', 'age']
  }
};

/**
 * generate('menu', { locale: 'ja-JP', count: 2, seed: 'demo' })
 * Same seed + options → same data, every time.
 */
export function generate(domain, opts = {}) {
  const d = DOMAINS[domain];
  if (!d) throw new Error(`Unknown domain "${domain}". Try one of: ${Object.keys(DOMAINS).join(', ')}`);
  const locale = opts.locale || 'en-US';
  getLocale(locale); // validate early
  const count = Math.max(1, Math.min(Number(opts.count) || 1, 500));
  const seed = opts.seed ?? Math.random().toString(36).slice(2, 10);
  const root = createRng(`${seed}|${domain}|${locale}`);
  const items = Array.from({ length: count }, (_, i) => d.one(root.fork(String(i)), { ...opts, locale }));
  return { notice: NOTICE, synthetic: true, domain, locale, seed: String(seed), count, items };
}

export function rows(result) {
  return DOMAINS[result.domain].rows(result.items);
}

export function toCSV(rowList) {
  if (!rowList.length) return '';
  const cols = Object.keys(rowList[0]);
  const esc = (v) => {
    const s = v == null ? '' : String(v);
    return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  };
  return '﻿' + [cols.join(','), ...rowList.map((r) => cols.map((c) => esc(r[c])).join(','))].join('\n');
}

export function meta() {
  return {
    domains: Object.fromEntries(Object.entries(DOMAINS).map(([k, v]) => [k, { label: v.label, options: v.options }])),
    locales: LOCALE_CODES.map((c) => ({ code: c, country: LOCALES[c].country, currency: LOCALES[c].currency, units: LOCALES[c].units })),
    cuisines: CUISINE_CODES.map((c) => ({ code: c, label: CUISINES[c].label })),
    airports: Object.keys(AIRPORTS),
    labPanels: Object.keys(PANELS),
    labProfiles: Object.keys(PROFILES)
  };
}

export { createRng, getLocale, LOCALE_CODES };
