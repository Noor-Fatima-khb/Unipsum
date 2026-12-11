import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generate, rows, toCSV, meta, LOCALE_CODES } from '../src/index.js';
import { distanceKm, zonedToUtc, localStamp } from '../src/gen/flights.js';
import { PANELS } from '../src/gen/labs.js';

test('same seed → identical data; different seed → different data', () => {
  const a = generate('people', { locale: 'ja-JP', count: 5, seed: 'abc', today: '2026-12-01' });
  const b = generate('people', { locale: 'ja-JP', count: 5, seed: 'abc', today: '2026-12-01' });
  const c = generate('people', { locale: 'ja-JP', count: 5, seed: 'abd', today: '2026-12-01' });
  assert.deepEqual(a, b);
  assert.notDeepEqual(a.items.map((p) => p.fullName), c.items.map((p) => p.fullName));
});

test('every locale × domain generates without throwing', () => {
  for (const locale of LOCALE_CODES) {
    for (const d of ['people', 'menu', 'flights', 'labs']) {
      const r = generate(d, { locale, seed: 's', count: 2 });
      assert.equal(r.items.length, 2, `${d}/${locale}`);
      assert.ok(rows(r).length >= 2);
    }
  }
});

test('Japanese, Korean and Chinese names are family-name first in native script', () => {
  for (const [locale, re] of [['ja-JP', /^[一-鿿]+ [぀-ヿ一-鿿]+$/], ['ko-KR', /^[가-힯]{2,4}$/], ['zh-CN', /^[一-鿿]{2,4}$/]]) {
    for (const p of generate('people', { locale, count: 20, seed: 'cjk' }).items) {
      assert.match(p.fullName, re, `${locale}: ${p.fullName}`);
      assert.ok(p.latinName.startsWith(p.latinName.split(' ')[0]));
    }
  }
});

test('Spanish/Mexican people carry two surnames; Egyptian names are three-part', () => {
  for (const p of generate('people', { locale: 'es-MX', count: 20, seed: 'mx' }).items) assert.ok(p.familyName.split(' ').length >= 2, p.fullName);
  for (const p of generate('people', { locale: 'ar-EG', count: 20, seed: 'eg' }).items) assert.ok(p.latinName.split(' ').length >= 3, p.latinName);
});

test('regional coherence: Indian surnames match the city’s region', () => {
  const south = new Set(['Iyer', 'Reddy', 'Nair', 'Rao', 'Menon', 'Pillai', 'Krishnan', 'Subramanian', 'Naidu', 'Hegde']);
  const southCities = new Set(['Bengaluru', 'Chennai', 'Hyderabad', 'Kochi']);
  for (const p of generate('people', { locale: 'en-IN', count: 120, seed: 'in' }).items) {
    assert.equal(south.has(p.familyName), southCities.has(p.city), `${p.fullName} in ${p.city}`);
  }
});

test('safe by default: emails on example domains, US/UK phones in fictional ranges', () => {
  for (const p of generate('people', { locale: 'en-US', count: 30, seed: 'safe' }).items) {
    assert.match(p.email, /@example\.(com|net|org)$/);
    assert.match(p.phone, /^\(\d{3}\) 555-01\d\d$/);
  }
  for (const p of generate('people', { locale: 'en-GB', count: 30, seed: 'safe' }).items) {
    assert.match(p.phone, /^(07700 900\d{3}|0\d{2,3} (7946|496) 0\d{3})$/);
  }
  const real = generate('people', { locale: 'ko-KR', count: 10, seed: 'r', safeEmails: false }).items;
  assert.ok(real.some((p) => /naver|daum|kakao|gmail/.test(p.email)));
});

test('menu prices are local currency, rounded the local way', () => {
  const jp = generate('menu', { locale: 'ja-JP', cuisine: 'japanese', seed: 'm' }).items[0];
  for (const s of jp.sections) for (const i of s.items) {
    assert.equal(i.price.currency, 'JPY');
    assert.equal(i.price.amount % 10, 0, 'yen prices end in 0');
  }
  const pk = generate('menu', { locale: 'en-PK', cuisine: 'pakistani', seed: 'm' }).items[0];
  const karahi = pk.sections.flatMap((s) => s.items).find((i) => i.name === 'Chicken karahi');
  assert.ok(karahi.price.amount >= 700 && karahi.price.amount <= 2500, 'karahi priced like Pakistan, got ' + karahi.price.formatted);
  const us = generate('menu', { locale: 'en-US', cuisine: 'italian', seed: 'm' }).items[0];
  const mains = us.sections[1].items.map((i) => i.price.amount);
  assert.ok(Math.min(...mains) > 12 && Math.max(...mains) < 45);
});

test('great-circle distances match published figures (±2%)', () => {
  const near = (got, want) => assert.ok(Math.abs(got - want) / want < 0.02, `${got} vs ${want}`);
  near(distanceKm('JFK', 'LHR'), 5540);
  near(distanceKm('LHE', 'DXB'), 1950);
  near(distanceKm('SIN', 'EWR'), 15330);
});

test('time zones and DST are handled correctly', () => {
  // 08:00 in New York on 1 July (EDT, UTC−4) is 12:00 UTC
  assert.equal(new Date(zonedToUtc(2026, 6, 1, 8, 0, 'America/New_York')).toISOString(), '2026-07-01T12:00:00.000Z');
  // 08:00 in New York on 1 Jan (EST, UTC−5) is 13:00 UTC
  assert.equal(new Date(zonedToUtc(2026, 0, 1, 8, 0, 'America/New_York')).toISOString(), '2026-01-01T13:00:00.000Z');
  // India is UTC+5:30 with no DST
  assert.equal(localStamp(Date.UTC(2026, 0, 1, 0, 0), 'Asia/Kolkata').utcOffset, 'UTC+5:30');
});

test('itineraries are internally consistent', () => {
  for (const seed of ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']) {
    const it = generate('flights', { locale: 'en-PK', seed }).items[0];
    for (let i = 0; i < it.segments.length; i++) {
      const s = it.segments[i];
      const dep = Date.parse(s.departure.iso), arr = Date.parse(s.arrival.iso);
      assert.equal((arr - dep) / 60000, s.durationMinutes, 'arrival − departure = block time');
      if (i > 0) assert.ok(dep > Date.parse(it.segments[i - 1].arrival.iso), 'connection departs after arrival');
    }
    assert.match(it.recordLocator, /^[A-HJ-NP-Z2-9]{6}$/);
    assert.match(it.passenger.boardingName, /^[A-Z ]+\/[A-Z ]+ M[RS]$/);
  }
});

test('no unrealistic nonstops from secondary airports by foreign hub carriers', () => {
  for (let i = 0; i < 40; i++) {
    const it = generate('flights', { locale: 'en-PK', from: 'LHE', to: 'BOS', seed: 'x' + i }).items[0];
    if (it.stops === 0) assert.equal(it.segments[0].airlineCode, 'PK');
  }
});

test('lab values: reference ranges, flags and units behave', () => {
  const r = generate('labs', { locale: 'en-US', seed: 'ida', profile: 'iron-deficiency', panels: ['cbc'], count: 10 });
  const flagged = r.items.flatMap((x) => x.panels[0].results).filter((x) => x.key === 'mcv');
  assert.ok(flagged.filter((x) => x.flag === 'L').length >= 7, 'iron deficiency → low MCV most of the time');

  const healthy = generate('labs', { locale: 'en-US', seed: 'h', profile: 'healthy', panels: ['bmp'], count: 30 });
  const flags = healthy.items.flatMap((x) => x.panels[0].results).filter((x) => x.flag).length;
  assert.ok(flags < 15, 'healthy panels are mostly unflagged, got ' + flags);

  const us = generate('labs', { locale: 'en-US', seed: 'u', panels: ['bmp'] }).items[0].panels[0].results.find((x) => x.key === 'glu');
  const gb = generate('labs', { locale: 'en-GB', seed: 'u', panels: ['bmp'] }).items[0].panels[0].results.find((x) => x.key === 'glu');
  assert.equal(us.unit, 'mg/dL');
  assert.equal(gb.unit, 'mmol/L');
  assert.equal(gb.reference, '3.9–5.5');

  // Flag must agree with the reference for simple ranges
  for (const rep of generate('labs', { locale: 'en-US', seed: 'z', panels: ['cbc', 'bmp'], count: 20 }).items) {
    for (const p of rep.panels) for (const x of p.results) {
      const [lo, hi] = x.reference.split('–').map(Number);
      if (x.value < lo) assert.match(x.flag, /^L/, JSON.stringify(x));
      else if (x.value > hi) assert.match(x.flag, /^H/, JSON.stringify(x));
      else assert.equal(x.flag, '', JSON.stringify(x));
    }
  }
  assert.ok(Object.keys(PANELS).length >= 6);
});

test('CSV escapes commas/quotes and starts with a BOM for Excel', () => {
  const csv = toCSV([{ a: 'x, y', b: 'say "hi"', c: 3 }]);
  assert.equal(csv, '﻿a,b,c\n"x, y","say ""hi""",3');
});

test('meta lists every domain and locale', () => {
  const m = meta();
  assert.deepEqual(Object.keys(m.domains), ['people', 'menu', 'flights', 'labs']);
  assert.equal(m.locales.length, LOCALE_CODES.length);
});

test('helpful errors for bad input', () => {
  assert.throws(() => generate('cars'), /Unknown domain/);
  assert.throws(() => generate('people', { locale: 'xx-XX' }), /Unknown locale/);
  assert.throws(() => generate('menu', { cuisine: 'martian' }), /Unknown cuisine/);
});

test('every result is clearly marked as synthetic', () => {
  for (const d of ['people', 'menu', 'flights', 'labs']) {
    const r = generate(d, { seed: 'n' });
    assert.equal(r.synthetic, true);
    assert.match(r.notice, /SYNTHETIC SAMPLE DATA/);
  }
});
