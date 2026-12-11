import { getLocale } from '../data/locales.js';
import { CUISINES, CUISINE_CODES } from '../data/cuisines.js';
import { money } from '../money.js';

const TAG_LABEL = { v: 'Vegetarian', vg: 'Vegan', gf: 'Gluten-free', s: 'Spicy' };

/**
 * menu(r, { locale, cuisine, itemsPerSection }) → a full restaurant menu priced
 * in local currency at local price levels.
 */
export function menu(r, opts = {}) {
  const loc = getLocale(opts.locale || 'en-US');
  // default: the locale's own cuisine, so a Tokyo menu is Japanese and a Lahore menu is Pakistani
  const code = opts.cuisine || loc.cuisines[0];
  const c = CUISINES[code];
  if (!c) throw new Error(`Unknown cuisine "${code}". Try one of: ${CUISINE_CODES.join(', ')}`);
  const region = r.pick(loc.regions);
  const city = r.pick(region.cities);
  const per = opts.itemsPerSection || 0;

  const sections = c.sections.map(([name, base, dishes]) => {
    const chosen = per ? r.sample(dishes, Math.min(per, dishes.length)) : dishes;
    return {
      name,
      items: chosen.map(([dish, desc, tags, mult, nativeName]) => {
        const usd = c.main * base * mult * r.float(0.92, 1.08);
        const tagList = tags ? tags.split(' ') : [];
        return {
          name: dish,
          nativeName: nativeName || null,
          description: desc,
          tags: tagList,
          dietary: tagList.map((t) => TAG_LABEL[t]),
          price: money(usd, loc),
          popular: r.bool(0.15)
        };
      })
    };
  });

  const open = r.pick(['11:00', '11:30', '12:00', '17:00']);
  const close = r.pick(['22:00', '22:30', '23:00', '00:00']);
  return {
    restaurant: r.pick(c.names),
    cuisine: code,
    cuisineLabel: c.label,
    locale: loc.code,
    currency: loc.currency,
    address: loc.address(r, city),
    city: city.city,
    phone: loc.phone(r, city),
    hours: `${open}–${close}`,
    rating: Math.round(r.float(3.9, 4.9) * 10) / 10,
    reviewCount: Math.round(Math.exp(r.float(3.5, 7.5))),
    serviceNote: loc.countryCode === 'US' ? 'A 20% service charge is added for parties of 6 or more.'
      : loc.countryCode === 'GB' ? 'A discretionary 12.5% service charge will be added to your bill.'
      : loc.countryCode === 'JP' ? 'お通し (table charge) applies in the evening.'
      : loc.countryCode === 'FR' ? 'Prix nets, service compris.'
      : loc.countryCode === 'PK' ? 'Prices are exclusive of GST.'
      : '',
    sections
  };
}

export function menuRows(m) {
  return m.sections.flatMap((s) => s.items.map((i) => ({
    restaurant: m.restaurant, section: s.name, name: i.name, nativeName: i.nativeName || '', description: i.description,
    dietary: i.dietary.join(', '), price: i.price.formatted, amount: i.price.amount, currency: i.price.currency
  })));
}
