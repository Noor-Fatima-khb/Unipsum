import { AIRPORTS, AIRLINES, HOME_AIRPORTS } from '../data/aviation.js';
import { getLocale } from '../data/locales.js';
import { person, asciiFold } from './people.js';
import { money } from '../money.js';

const R = 6371;
const rad = (d) => (d * Math.PI) / 180;

export function distanceKm(a, b) {
  const [, , la1, lo1] = AIRPORTS[a];
  const [, , la2, lo2] = AIRPORTS[b];
  const dLa = rad(la2 - la1), dLo = rad(lo2 - lo1);
  const h = Math.sin(dLa / 2) ** 2 + Math.cos(rad(la1)) * Math.cos(rad(la2)) * Math.sin(dLo / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(h)));
}

// ---- time zone helpers (no libraries: Intl does the DST work) ----

const dtfCache = {};
function parts(ms, tz) {
  const f = dtfCache[tz] || (dtfCache[tz] = new Intl.DateTimeFormat('en-US', {
    timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', weekday: 'short'
  }));
  const o = {};
  for (const p of f.formatToParts(new Date(ms))) o[p.type] = p.value;
  return o;
}
function offsetMin(ms, tz) {
  const p = parts(ms, tz);
  const asUtc = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute);
  return Math.round((asUtc - Math.floor(ms / 60000) * 60000) / 60000);
}
/** local wall-clock time in tz → UTC epoch ms */
export function zonedToUtc(y, mo, d, h, mi, tz) {
  const guess = Date.UTC(y, mo, d, h, mi);
  let ms = guess - offsetMin(guess, tz) * 60000;
  ms = guess - offsetMin(ms, tz) * 60000; // second pass settles DST edges
  return ms;
}
export function localStamp(ms, tz) {
  const p = parts(ms, tz);
  const off = offsetMin(ms, tz);
  const sign = off >= 0 ? '+' : '-';
  const a = Math.abs(off);
  return {
    date: `${p.year}-${p.month}-${p.day}`,
    time: `${p.hour}:${p.minute}`,
    weekday: p.weekday,
    iso: `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:00${sign}${String(Math.floor(a / 60)).padStart(2, '0')}:${String(a % 60).padStart(2, '0')}`,
    utcOffset: `UTC${sign}${Math.floor(a / 60)}${a % 60 ? ':' + String(a % 60).padStart(2, '0') : ''}`
  };
}

export const fmtDuration = (m) => `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}m`;

// ---- route planning ----

const RANGE = { narrow: 6200, 'A321LR': 7400, 'A321XLR': 8700, wide: 15300, '777-200LR': 15800, 'A350-900ULR': 16500 };
const NARROW = ['A320neo', 'A321neo', '737-800', '737 MAX 8'];
const TICKET_PREFIX = { AA: '001', DL: '006', UA: '016', BA: '125', AF: '057', KL: '074', LH: '220', TK: '235', EK: '176', QR: '157', SQ: '618', NH: '205', JL: '131', QF: '081', CX: '160', AC: '014', EY: '607', AI: '098', PK: '214', KE: '180', MS: '077', ET: '071' };
const FIRST_CLASS = new Set(['EK', 'SQ', 'AF', 'LH', 'BA', 'JL', 'NH', 'QR', 'EY', 'CX', 'AA']);

function maxRange(airline) {
  const fleet = airline[4];
  return Math.max(...fleet.map((t) => RANGE[t] || (/^A3[2]|^737/.test(t) ? RANGE.narrow : RANGE.wide)));
}

function blockMinutes(km, from, to) {
  const speed = km < 800 ? 600 : km < 2500 ? 740 : 830; // km/h incl. climb & descent
  const lonDelta = AIRPORTS[to][3] - AIRPORTS[from][3];
  const eastbound = (lonDelta > 0 && lonDelta < 180) || lonDelta < -180;
  const wind = km > 2500 ? (eastbound ? 0.95 : 1.07) : 1; // jet stream
  return Math.round(((km / speed) * 60 * wind + 25) / 5) * 5;
}

function aircraftFor(r, airline, km) {
  if (km < 4200 && !(airline[4].length === 1 && /A321/.test(airline[4][0]))) return r.pick(NARROW);
  const fitting = airline[4].filter((t) => (RANGE[t] || (/^A321/.test(t) ? RANGE.narrow : RANGE.wide)) >= km);
  return r.pick(fitting.length ? fitting : airline[4]);
}

function planRoute(r, from, to) {
  const d = distanceKm(from, to);
  // A nonstop needs an airline hubbed at one end, and the other end must be a
  // big international gateway (or the trip is domestic / short regional hop).
  // Stops a random hub carrier "flying" Lahore → JFK nonstop.
  const sameCountry = AIRPORTS[from][1] === AIRPORTS[to][1];
  const direct = AIRLINES.filter((a) => {
    if (maxRange(a) < d * 1.02) return false;
    const far = a[3].includes(from) ? to : a[3].includes(to) ? from : null;
    if (!far) return false;
    if (sameCountry || d < 3000) return true;
    if (d > 7000) {
      // long-haul nonstops only go to the world's biggest hubs, and smaller
      // flag carriers only to a handful of them
      return SMALL_NETWORK.has(a[0]) ? FLAG_CARRIER_LONGHAUL.has(far) : TOP_HUBS.has(far);
    }
    return GATEWAYS.has(far);
  });
  if (direct.length && r.bool(d > 9000 ? 0.6 : 0.9)) return { airline: r.pick(direct), stops: [] };
  // connect over a hub, keeping the detour sensible
  const connections = (strict) => {
    const out = [];
    for (const a of AIRLINES) {
      for (const hub of a[3]) {
        if (hub === from || hub === to) continue;
        const l1 = distanceKm(from, hub), l2 = distanceKm(hub, to);
        if (l1 < 600 || l2 < 600) continue; // no pointless positioning hops
        if (l1 > maxRange(a) || l2 > maxRange(a)) continue;
        // each leg must itself be believable: long legs only touch big gateways
        const legOk = (end, km) => km < 6500 || GATEWAYS.has(end) || AIRPORTS[end][1] === AIRPORTS[hub][1];
        if (strict && (!legOk(from, l1) || !legOk(to, l2))) continue;
        const detour = (l1 + l2) / d;
        if (detour < 1.8) out.push({ airline: a, stops: [hub], detour });
      }
    }
    return out.sort((x, y) => x.detour - y.detour);
  };
  const strict = connections(true);
  const good = strict.filter((o) => o.detour < 1.3);
  if (good.length) return r.pick(good.slice(0, 6));
  if (direct.length) return { airline: r.pick(direct), stops: [] };
  const any = strict.length ? strict : connections(false);
  if (any.length) return any[0];
  // very short or unusual pairs: a regional carrier of either country flies it
  const local = AIRLINES.filter((a) => (a[2] === AIRPORTS[from][1] || a[2] === AIRPORTS[to][1]) && maxRange(a) >= d);
  return { airline: r.pick(local.length ? local : AIRLINES.filter((a) => maxRange(a) >= d)), stops: [] };
}

const TOP_HUBS = new Set(['JFK', 'EWR', 'LAX', 'SFO', 'ORD', 'ATL', 'YYZ', 'LHR', 'CDG', 'FRA', 'AMS', 'IST', 'DXB', 'DOH', 'AUH', 'SIN', 'HKG', 'NRT', 'HND', 'ICN', 'PEK', 'PVG', 'SYD']);
const SMALL_NETWORK = new Set(['PK', 'MS', 'KQ', 'AM', 'LA', 'TG', 'AI', '6E', 'AZ', 'IB', 'ET', 'NZ', 'B6', 'VS']);
const FLAG_CARRIER_LONGHAUL = new Set(['LHR', 'JFK', 'YYZ', 'CDG', 'FRA', 'PEK', 'IST', 'DXB', 'MAD', 'LAX', 'SFO', 'NRT', 'HND', 'SYD']);
const GATEWAYS = new Set(['JFK', 'EWR', 'LAX', 'SFO', 'ORD', 'ATL', 'MIA', 'YYZ', 'LHR', 'CDG', 'FRA', 'AMS', 'MAD', 'IST', 'DXB', 'DOH', 'AUH', 'SIN', 'HKG', 'NRT', 'HND', 'ICN', 'PEK', 'PVG', 'SYD', 'GRU', 'MEX', 'JNB', 'ADD', 'DEL', 'BOM', 'BKK']);
const LOCATOR = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/**
 * itinerary(r, { locale, from, to, date, cabin }) → a coherent itinerary:
 * real airports and hubs, great-circle distances, jet-stream-adjusted block
 * times, local departure/arrival times with correct UTC offsets and DST.
 */
export function itinerary(r, opts = {}) {
  const loc = getLocale(opts.locale || 'en-US');
  const homes = HOME_AIRPORTS[loc.code] || ['JFK'];
  const from = (opts.from || r.pick(homes)).toUpperCase();
  if (!AIRPORTS[from]) throw new Error(`Unknown airport ${from}`);
  let to = opts.to && opts.to.toUpperCase();
  if (to && !AIRPORTS[to]) throw new Error(`Unknown airport ${to}`);
  if (!to) {
    const cands = Object.keys(AIRPORTS).filter((c) => c !== from && AIRPORTS[c][0] !== AIRPORTS[from][0]);
    to = r.pick(cands);
  }
  const plan = planRoute(r, from, to);
  const airline = plan.airline;
  const cabin = opts.cabin || r.weighted([['Economy', 70], ['Premium Economy', 12], ['Business', 15], ['First', FIRST_CLASS.has(airline[0]) ? 3 : 0]]);

  const base = opts.date ? new Date(opts.date + 'T00:00:00Z') : new Date(Date.now() + r.int(10, 80) * 864e5);
  const stops = [from, ...plan.stops, to];
  const segments = [];
  const layovers = [];
  let t = null;

  for (let i = 0; i < stops.length - 1; i++) {
    const a = stops[i], b = stops[i + 1];
    const km = distanceKm(a, b);
    const mins = blockMinutes(km, a, b);
    let depUtc;
    if (t === null) {
      const hour = km > 7000 ? r.pick([9, 10, 13, 17, 19, 20, 21, 22, 23]) : r.int(6, 21);
      depUtc = zonedToUtc(base.getUTCFullYear(), base.getUTCMonth(), base.getUTCDate(), hour, r.pick([0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55]), AIRPORTS[a][4]);
    } else {
      const lay = r.int(14, 42) * 5; // 70–210 min
      layovers.push({ airport: a, city: AIRPORTS[a][0], minutes: lay, duration: fmtDuration(lay) });
      depUtc = t + lay * 60000;
    }
    const arrUtc = depUtc + mins * 60000;
    const dep = localStamp(depUtc, AIRPORTS[a][4]);
    const arr = localStamp(arrUtc, AIRPORTS[b][4]);
    const dayDiff = Math.round((Date.parse(arr.date) - Date.parse(dep.date)) / 864e5);
    const ac = aircraftFor(r, airline, km);
    const wide = !NARROW.includes(ac) && !/A321/.test(ac);
    const cabinRows = { First: [1, 2], Business: [wide ? 5 : 1, wide ? 12 : 4], 'Premium Economy': [wide ? 20 : 6, wide ? 25 : 8], Economy: [wide ? 30 : 10, wide ? 58 : 32] }[cabin];
    const seatLetters = cabin === 'First' ? 'ADGK' : wide ? (cabin === 'Business' ? 'ADGK' : 'ABCDEFGHJK') : (cabin === 'Business' ? 'ACDF' : 'ABCDEF');
    segments.push({
      flightNumber: airline[0] + ' ' + (km > 4000 ? r.int(1, 299) : r.int(300, 2999)),
      airline: airline[1],
      airlineCode: airline[0],
      aircraft: ac,
      from: { code: a, city: AIRPORTS[a][0], airport: AIRPORTS[a][5], terminal: r.pick(['1', '2', '3', '4', '5', 'A', 'B', 'C']) },
      to: { code: b, city: AIRPORTS[b][0], airport: AIRPORTS[b][5], terminal: r.pick(['1', '2', '3', 'A', 'B', 'E']) },
      departure: { ...dep, timeZone: AIRPORTS[a][4] },
      arrival: { ...arr, timeZone: AIRPORTS[b][4], dayOffset: dayDiff },
      durationMinutes: mins,
      duration: fmtDuration(mins),
      distanceKm: km,
      seat: r.int(cabinRows[0], cabinRows[1]) + seatLetters[r.int(0, seatLetters.length - 1)],
      gate: r.pick(['A', 'B', 'C', 'D', 'E', 'F']) + r.int(1, 48)
    });
    t = arrUtc;
  }

  const totalKm = segments.reduce((s, x) => s + x.distanceKm, 0);
  const totalMinutes = Math.round((t - Date.parse(segments[0].departure.iso)) / 60000);
  const mult = { Economy: 1, 'Premium Economy': 1.7, Business: 4.2, First: 7 }[cabin];
  const fareUsd = (90 + 0.085 * totalKm) * mult * r.float(0.8, 1.35);
  const pax = person(r.fork('pax'), { locale: loc.code });
  const lat = pax.latinName.split(' ');
  const [famPart, givPart] = pax.fullName !== pax.latinName
    ? (loc.nameOrder === 'eastern' ? [lat[0], lat.slice(1).join(' ')] : [lat.slice(1).join(' '), lat[0]])
    : [pax.familyName, pax.givenName];
  const clean = (x) => asciiFold(x).toUpperCase().replace(/[^A-Z ]/g, '').replace(/\s+/g, ' ').trim();
  const boardingName = `${clean(famPart)}/${clean(givPart)} ${pax.sex === 'f' ? 'MS' : 'MR'}`;

  return {
    recordLocator: Array.from({ length: 6 }, () => LOCATOR[r.int(0, LOCATOR.length - 1)]).join(''),
    ticketNumber: (TICKET_PREFIX[airline[0]] || r.digits(3)) + '-' + r.digits(10),
    passenger: { name: pax.fullName, latinName: pax.latinName, boardingName },
    cabin,
    baggage: cabin === 'Economy' ? '1 × 23 kg' : cabin === 'Premium Economy' ? '2 × 23 kg' : '2 × 32 kg',
    from: segments[0].from,
    to: segments[segments.length - 1].to,
    stops: plan.stops.length,
    stopsLabel: plan.stops.length ? `1 stop · ${plan.stops[0]}` : 'Nonstop',
    segments,
    layovers,
    totalMinutes,
    totalDuration: fmtDuration(totalMinutes),
    distanceKm: totalKm,
    fare: money(fareUsd, loc, { applyPriceLevel: false }),
    status: r.weighted([['On time', 70], ['Boarding', 8], [`Delayed ${r.int(2, 9) * 5} min`, 15], ['Gate changed', 7]])
  };
}

export function flightRows(list) {
  return list.map((it) => {
    const s0 = it.segments[0], sN = it.segments[it.segments.length - 1];
    return {
      route: `${it.from.code} → ${it.to.code}`, fromCity: it.from.city, toCity: it.to.city, airline: s0.airline, flightNumber: it.segments.map((s) => s.flightNumber).join(' / '),
      departDate: s0.departure.date, departTime: s0.departure.time, arriveTime: sN.arrival.time + ((d) => (d > 0 ? ` +${d}` : ''))(Math.round((Date.parse(sN.arrival.date) - Date.parse(s0.departure.date)) / 864e5)),
      duration: it.totalDuration, stops: it.stopsLabel, cabin: it.cabin, seat: s0.seat, gate: s0.gate, fare: it.fare.formatted, passenger: it.passenger.boardingName,
      recordLocator: it.recordLocator, aircraft: s0.aircraft, status: it.status
    };
  });
}
