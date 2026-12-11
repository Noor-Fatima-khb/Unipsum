import { getLocale } from '../data/locales.js';

const n = (x) => (Array.isArray(x) ? { native: x[0], latin: x[1] } : { native: x, latin: x });

export function asciiFold(s) {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/ı/g, 'i').replace(/ß/g, 'ss').replace(/ø/g, 'o').replace(/æ/g, 'ae').replace(/ł/g, 'l');
}

function slug(s) {
  return asciiFold(s).toLowerCase().replace(/[^a-z0-9]+/g, '');
}

/** Builds a name following the locale's real-world structure. */
export function makeName(r, loc, region, sex) {
  const given = n(r.pick(region.given[sex]));
  let fam = n(r.pick(region.family));
  let givenLatin = given.latin, givenNative = given.native;

  if (loc.muhammadPrefix && sex === 'm' && r.bool(loc.muhammadPrefix)) {
    givenLatin = 'Muhammad ' + givenLatin; givenNative = givenLatin;
  }

  let familyLatin = fam.latin, familyNative = fam.native;
  if (loc.surnameStyle === 'double-es') {
    // Spanish/Mexican: paternal surname + maternal surname
    const maternal = n(r.pick(region.family.filter((f) => n(f).latin !== fam.latin)));
    familyLatin = familyNative = `${fam.latin} ${maternal.latin}`;
  } else if (loc.surnameStyle === 'double-pt') {
    // Brazilian: maternal surname + paternal surname (paternal is the one used day to day)
    const maternal = n(r.pick(region.family.filter((f) => n(f).latin !== fam.latin)));
    familyLatin = familyNative = `${maternal.latin} ${fam.latin}`;
  } else if (loc.surnameStyle === 'patronymic-ar') {
    // Egyptian: own name + father's name + family/grandfather's name
    const father = n(r.pick(region.given.m));
    familyLatin = `${father.latin} ${fam.latin}`;
    familyNative = `${father.native} ${fam.native}`;
  }

  const eastern = loc.nameOrder === 'eastern';
  const joinNative = loc.joinNative !== undefined ? loc.joinNative : (eastern ? '' : ' ');
  const fullNative = eastern ? familyNative + (loc.code === 'ja-JP' ? ' ' : joinNative) + givenNative : `${givenNative} ${familyNative}`;
  const fullLatin = eastern ? `${familyLatin} ${givenLatin}` : `${givenLatin} ${familyLatin}`;
  const hasScript = fullNative !== fullLatin;

  // Display name: what you'd see on a profile card in that country.
  const displayName = hasScript ? fullNative : fullLatin;
  // Short name: what a UI would greet you with
  const shortName = loc.surnameStyle === 'double-es' || loc.surnameStyle === 'double-pt'
    ? `${givenLatin.split(' ')[0]} ${fam.latin}`
    : eastern ? (loc.code === 'ja-JP' ? `${familyNative}さん` : fullNative) : givenLatin.split(' ')[0];

  const initials = eastern && hasScript
    ? (loc.code === 'ko-KR' || loc.code === 'zh-CN' ? familyNative : familyNative[0])
    : (givenLatin[0] + (familyLatin.split(' ').pop()[0] || '')).toUpperCase();

  return {
    givenName: hasScript ? givenNative : givenLatin,
    familyName: hasScript ? familyNative : familyLatin,
    fullName: displayName,
    latinName: fullLatin,
    shortName,
    initials,
    _givenLatin: asciiFold(givenLatin.replace(/^Muhammad /, '').split(' ')[0]),
    _familyLatin: asciiFold(fam.latin)
  };
}

function email(r, loc, nm, safe) {
  let domain = r.pick(loc.emailDomains);
  let local;
  if (loc.numericEmail && domain === loc.numericEmail) {
    local = String(r.int(10000000, 3999999999)); // QQ-style numeric ids
  } else {
    const g = slug(nm._givenLatin), f = slug(nm._familyLatin);
    local = r.pick([`${g}.${f}`, `${g}${f}`, `${g[0]}${f}`, `${g}.${f}${r.int(1, 99)}`, `${g}${r.int(80, 2005)}`, `${f}.${g}`]);
  }
  if (safe) domain = r.pick(['example.com', 'example.net', 'example.org']);
  return `${local}@${domain}`;
}

const AVATAR = ['#F97316', '#0EA5E9', '#22C55E', '#A855F7', '#EF4444', '#14B8A6', '#EAB308', '#6366F1', '#EC4899', '#84CC16'];

/**
 * person(r, opts) → one realistic person for the locale.
 * opts.safeEmails (default true) swaps real providers for example.com/.net/.org
 * so generated data can never email a real inbox.
 */
export function person(r, opts = {}) {
  const loc = getLocale(opts.locale || 'en-US');
  const region = r.pick(loc.regions);
  const city = r.pick(region.cities);
  const sex = opts.sex || (r.bool() ? 'f' : 'm');
  const nm = makeName(r, loc, region, sex);
  const age = opts.age || Math.round(Math.min(84, Math.max(18, r.normal(38, 13))));
  const now = new Date(opts.today || Date.now());
  const birth = new Date(Date.UTC(now.getUTCFullYear() - age, r.int(0, 11), r.int(1, 28)));
  const address = loc.address(r, city);
  const { _givenLatin, _familyLatin, ...name } = nm;
  return {
    id: 'usr_' + r.digits(6),
    ...name,
    sex,
    age,
    birthDate: birth.toISOString().slice(0, 10),
    email: email(r, loc, nm, opts.safeEmails !== false),
    phone: loc.phone(r, city),
    username: slug(_givenLatin).slice(0, 10) + (r.bool() ? '_' : '') + slug(_familyLatin).slice(0, 6) + (r.bool(0.6) ? r.int(1, 99) : ''),
    avatarColor: r.pick(AVATAR),
    address: { ...address, country: loc.country, countryCode: loc.countryCode },
    city: city.city,
    region: region.name || undefined,
    locale: loc.code
  };
}

export function people(r, opts = {}) {
  const count = opts.count || 10;
  return Array.from({ length: count }, (_, i) => person(r.fork('p' + i), opts));
}

/** Flat rows (CSV, Figma layers, tables) */
export function peopleRows(list) {
  return list.map((p) => ({
    fullName: p.fullName, latinName: p.latinName, givenName: p.givenName, familyName: p.familyName,
    shortName: p.shortName, initials: p.initials, age: p.age, birthDate: p.birthDate, email: p.email, phone: p.phone,
    username: '@' + p.username, address: p.address.native || p.address.formatted, addressLatin: p.address.formatted,
    city: p.city, country: p.address.country, avatarColor: p.avatarColor
  }));
}
