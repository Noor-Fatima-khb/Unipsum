// src/rng.js
function hashSeed(seed) {
  const s = String(seed ?? Date.now());
  let h = 1779033703 ^ s.length;
  for (let i = 0; i < s.length; i++) {
    h = Math.imul(h ^ s.charCodeAt(i), 3432918353);
    h = h << 13 | h >>> 19;
  }
  h ^= h >>> 16;
  h = Math.imul(h, 2246822507);
  h ^= h >>> 13;
  h = Math.imul(h, 3266489909);
  h ^= h >>> 16;
  return h >>> 0;
}
function createRng(seed) {
  let a = hashSeed(seed);
  const next = () => {
    a = a + 1831565813 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
  for (let i = 0; i < 4; i++) next();
  const rng = {
    next,
    float: (min = 0, max = 1) => min + next() * (max - min),
    int: (min, max) => Math.floor(min + next() * (max - min + 1)),
    bool: (p = 0.5) => next() < p,
    pick: (arr) => arr[Math.floor(next() * arr.length)],
    /** weighted pick: items [[value, weight], ...] */
    weighted: (items) => {
      const total = items.reduce((s, [, w]) => s + w, 0);
      let r = next() * total;
      for (const [v, w] of items) {
        if ((r -= w) <= 0) return v;
      }
      return items[items.length - 1][0];
    },
    /** n distinct items */
    sample: (arr, n2) => {
      const copy = arr.slice();
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy.slice(0, n2);
    },
    /** Box–Muller normal */
    normal: (mean = 0, sd = 1) => {
      let u = 0, v = 0;
      while (u === 0) u = next();
      while (v === 0) v = next();
      return mean + sd * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
    },
    digits: (n2) => Array.from({ length: n2 }, () => Math.floor(next() * 10)).join(""),
    /** fork a child stream so adding a field later doesn't reshuffle everything */
    fork: (label) => createRng(hashSeed(seed) + ":" + label)
  };
  return rng;
}

// src/data/locales.js
var pad = (n2, w) => String(n2).padStart(w, "0");
var POSTAL_LETTERS = "ABDEFGHJLNPQRSTUWXYZ";
var EASTERN_DIGITS = "\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669";
var toEastern = (s) => String(s).replace(/\d/g, (d) => EASTERN_DIGITS[d]);
var LOCALES = {
  "en-US": {
    country: "United States",
    countryCode: "US",
    currency: "USD",
    fx: 1,
    priceLevel: 1,
    units: "conventional",
    nameOrder: "western",
    surnameStyle: "single",
    regions: [{
      given: {
        f: ["Olivia", "Emma", "Ava", "Sophia", "Mia", "Isabella", "Harper", "Amelia", "Maya", "Chloe", "Grace", "Zoe", "Aaliyah", "Priya", "Camila"],
        m: ["Liam", "Noah", "Oliver", "James", "Elijah", "Lucas", "Mason", "Ethan", "Benjamin", "Daniel", "Mateo", "Jackson", "Isaiah", "Ryan", "Andre"]
      },
      family: ["Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis", "Rodriguez", "Martinez", "Nguyen", "Kim", "Patel", "Wilson", "Anderson", "Thomas", "Taylor", "Moore", "Jackson", "Lee", "Washington", "Cohen"],
      cities: [
        { city: "Austin", region: "TX", postal: ["78701", "78702", "78704", "78745", "78751"], area: "512" },
        { city: "Brooklyn", region: "NY", postal: ["11201", "11211", "11215", "11217", "11238"], area: "718" },
        { city: "Chicago", region: "IL", postal: ["60607", "60614", "60622", "60640", "60647"], area: "312" },
        { city: "Seattle", region: "WA", postal: ["98101", "98103", "98107", "98115", "98122"], area: "206" },
        { city: "Atlanta", region: "GA", postal: ["30303", "30306", "30308", "30312", "30318"], area: "404" },
        { city: "San Francisco", region: "CA", postal: ["94103", "94110", "94114", "94117", "94122"], area: "415" },
        { city: "Denver", region: "CO", postal: ["80202", "80205", "80206", "80210", "80218"], area: "303" },
        { city: "Philadelphia", region: "PA", postal: ["19103", "19106", "19123", "19130", "19147"], area: "215" }
      ]
    }],
    address(r, c) {
      const street = r.pick(["Maple", "Oak", "Cedar", "Elm", "Washington", "Lincoln", "Park", "Lake", "Highland", "Sunset", "Pine", "Willow", "Franklin", "Jefferson"]) + " " + r.pick(["St", "Ave", "Blvd", "Dr", "Ln", "Rd", "Ct"]);
      const line1 = r.int(100, 9899) + " " + street;
      const line2 = r.bool(0.35) ? "Apt " + r.int(1, 24) + r.pick(["A", "B", "C", "D", "F"]) : "";
      const postalCode = r.pick(c.postal);
      return { line1, line2, locality: c.city, region: c.region, postalCode, formatted: `${line1}${line2 ? ", " + line2 : ""}, ${c.city}, ${c.region} ${postalCode}` };
    },
    // 555-0100…0199 is reserved for fiction — realistic but never a real person.
    phone: (r, c) => `(${c.area}) 555-01${pad(r.int(0, 99), 2)}`,
    emailDomains: ["gmail.com", "outlook.com", "icloud.com", "yahoo.com"],
    cuisines: ["american-diner", "italian", "mexican", "japanese"]
  },
  "en-GB": {
    country: "United Kingdom",
    countryCode: "GB",
    currency: "GBP",
    fx: 0.79,
    priceLevel: 0.95,
    units: "si",
    nameOrder: "western",
    surnameStyle: "single",
    regions: [{
      given: {
        f: ["Olivia", "Amelia", "Isla", "Ava", "Ivy", "Freya", "Lily", "Florence", "Evie", "Poppy", "Aisha", "Grace", "Sophie", "Harriet"],
        m: ["Muhammad", "Noah", "Oliver", "George", "Arthur", "Leo", "Harry", "Oscar", "Archie", "Henry", "Theo", "Freddie", "Alfie", "Callum"]
      },
      family: ["Smith", "Jones", "Taylor", "Brown", "Williams", "Wilson", "Johnson", "Davies", "Patel", "Robinson", "Wright", "Thompson", "Evans", "Walker", "Khan", "Hughes", "MacDonald", "Okafor"],
      cities: [
        // Ofcom reserves 020 7946 0xxx, 0161 496 0xxx etc. for drama — safe to show.
        { city: "London", outward: ["SE15", "N1", "E8", "SW11", "NW5", "E17", "W12"], land: "020 7946 0" },
        { city: "Manchester", outward: ["M1", "M4", "M14", "M20", "M21"], land: "0161 496 0" },
        { city: "Bristol", outward: ["BS1", "BS3", "BS6", "BS8"], land: "0117 496 0" },
        { city: "Leeds", outward: ["LS1", "LS6", "LS7", "LS8"], land: "0113 496 0" },
        { city: "Edinburgh", outward: ["EH1", "EH3", "EH6", "EH9"], land: "0131 496 0" }
      ]
    }],
    address(r, c) {
      const line1 = r.int(1, 220) + " " + r.pick(["High Street", "Station Road", "Church Lane", "Victoria Road", "Mill Lane", "Park Road", "Elm Grove", "Albert Street", "Queen's Road", "The Crescent", "Manor Way", "Kingsley Avenue"]);
      const line2 = r.bool(0.3) ? "Flat " + r.int(1, 12) : "";
      const postalCode = r.pick(c.outward) + " " + r.int(1, 9) + POSTAL_LETTERS[r.int(0, 19)] + POSTAL_LETTERS[r.int(0, 19)];
      return { line1, line2, locality: c.city, region: "", postalCode, formatted: `${line2 ? line2 + ", " : ""}${line1}, ${c.city} ${postalCode}` };
    },
    phone: (r, c) => r.bool(0.7) ? "07700 900" + pad(r.int(0, 999), 3) : c.land + pad(r.int(0, 999), 3),
    emailDomains: ["gmail.com", "outlook.com", "btinternet.com", "hotmail.co.uk", "icloud.com"],
    cuisines: ["indian", "italian", "french", "lebanese"]
  },
  "fr-FR": {
    country: "France",
    countryCode: "FR",
    currency: "EUR",
    fx: 0.92,
    priceLevel: 0.95,
    units: "si",
    nameOrder: "western",
    surnameStyle: "single",
    regions: [{
      given: {
        f: ["Louise", "Jade", "Ambre", "Emma", "Alice", "Rose", "Chlo\xE9", "L\xE9a", "Manon", "In\xE8s", "Camille", "Margaux", "Ana\xEFs"],
        m: ["Gabriel", "L\xE9o", "Rapha\xEBl", "Louis", "Arthur", "Jules", "Adam", "Ma\xEBl", "Lucas", "Hugo", "Nathan", "Th\xE9o", "Mathis"]
      },
      family: ["Martin", "Bernard", "Thomas", "Petit", "Robert", "Richard", "Durand", "Dubois", "Moreau", "Laurent", "Simon", "Michel", "Lefebvre", "Leroy", "Girard", "Fournier", "Benali", "Nguyen"],
      cities: [
        { city: "Paris", postal: Array.from({ length: 20 }, (_, i) => "750" + pad(i + 1, 2)) },
        { city: "Lyon", postal: Array.from({ length: 9 }, (_, i) => "6900" + (i + 1)) },
        { city: "Marseille", postal: ["13001", "13002", "13005", "13006", "13007", "13008"] },
        { city: "Bordeaux", postal: ["33000", "33100", "33200", "33300", "33800"] },
        { city: "Lille", postal: ["59000", "59800"] },
        { city: "Nantes", postal: ["44000", "44100", "44200", "44300"] },
        { city: "Toulouse", postal: ["31000", "31200", "31300", "31400", "31500"] }
      ]
    }],
    address(r, c) {
      const n2 = r.int(1, 148) + (r.bool(0.08) ? " bis" : "");
      const line1 = n2 + " " + r.pick(["rue de la R\xE9publique", "rue Victor Hugo", "avenue Jean Jaur\xE8s", "boulevard Voltaire", "rue des Lilas", "rue Pasteur", "all\xE9e des Tilleuls", "rue de la Paix", "place de la Mairie", "rue \xC9mile Zola", "quai des Chartrons"]);
      const fl = r.int(1, 6);
      const line2 = r.bool(0.3) ? (fl === 1 ? "1er" : fl + "e") + " \xE9tage" : "";
      const postalCode = r.pick(c.postal);
      return { line1, line2, locality: c.city, region: "", postalCode, formatted: `${line1}${line2 ? ", " + line2 : ""}, ${postalCode} ${c.city}` };
    },
    phone: (r) => "0" + r.pick(["6", "7"]) + " " + Array.from({ length: 4 }, () => r.digits(2)).join(" "),
    emailDomains: ["gmail.com", "orange.fr", "free.fr", "laposte.net", "outlook.fr"],
    cuisines: ["french", "italian", "lebanese", "japanese"]
  },
  "de-DE": {
    country: "Germany",
    countryCode: "DE",
    currency: "EUR",
    fx: 0.92,
    priceLevel: 0.85,
    units: "si",
    nameOrder: "western",
    surnameStyle: "single",
    regions: [{
      given: {
        f: ["Emilia", "Emma", "Hannah", "Mia", "Sofia", "Lina", "Mila", "Ella", "Lea", "Clara", "Marie", "Lena", "Leonie"],
        m: ["Noah", "Matteo", "Leon", "Paul", "Elias", "Finn", "Luca", "Felix", "Ben", "Henry", "Jonas", "Lukas", "Emil"]
      },
      family: ["M\xFCller", "Schmidt", "Schneider", "Fischer", "Weber", "Meyer", "Wagner", "Becker", "Schulz", "Hoffmann", "Koch", "Richter", "Wolf", "Sch\xE4fer", "Bauer", "Klein", "Y\u0131lmaz", "Nowak"],
      cities: [
        { city: "Berlin", postal: ["10115", "10119", "10245", "10405", "10437", "10961", "12043"] },
        { city: "Hamburg", postal: ["20095", "20249", "20357", "22765", "22767"] },
        { city: "M\xFCnchen", postal: ["80331", "80469", "80797", "81369", "81667"] },
        { city: "K\xF6ln", postal: ["50667", "50672", "50674", "50733", "51063"] },
        { city: "Frankfurt am Main", postal: ["60311", "60316", "60318", "60487", "60594"] },
        { city: "Leipzig", postal: ["04103", "04107", "04229", "04275", "04315"] }
      ]
    }],
    address(r, c) {
      const line1 = r.pick(["Hauptstra\xDFe", "Bahnhofstra\xDFe", "Schillerstra\xDFe", "Goethestra\xDFe", "Gartenstra\xDFe", "Lindenstra\xDFe", "Bergstra\xDFe", "Kirchweg", "Am Markt", "Friedrichstra\xDFe", "Mozartstra\xDFe", "Rosenweg"]) + " " + r.int(1, 140) + (r.bool(0.1) ? r.pick(["a", "b"]) : "");
      const postalCode = r.pick(c.postal);
      return { line1, line2: "", locality: c.city, region: "", postalCode, formatted: `${line1}, ${postalCode} ${c.city}` };
    },
    phone: (r) => "0" + r.pick(["151", "152", "160", "170", "171", "176", "157"]) + " " + r.digits(8),
    emailDomains: ["gmail.com", "gmx.de", "web.de", "t-online.de", "posteo.de"],
    cuisines: ["turkish", "italian", "korean", "french"]
  },
  "es-ES": {
    country: "Spain",
    countryCode: "ES",
    currency: "EUR",
    fx: 0.92,
    priceLevel: 0.75,
    units: "si",
    nameOrder: "western",
    surnameStyle: "double-es",
    regions: [{
      given: {
        f: ["Luc\xEDa", "Sof\xEDa", "Martina", "Mar\xEDa", "Julia", "Paula", "Valeria", "Carmen", "Daniela", "Alba", "Irene", "Elena"],
        m: ["Hugo", "Mart\xEDn", "Lucas", "Mateo", "Leo", "Daniel", "Alejandro", "Pablo", "Manuel", "\xC1lvaro", "Javier", "Diego"]
      },
      family: ["Garc\xEDa", "Rodr\xEDguez", "Gonz\xE1lez", "Fern\xE1ndez", "L\xF3pez", "Mart\xEDnez", "S\xE1nchez", "P\xE9rez", "G\xF3mez", "Mart\xEDn", "Jim\xE9nez", "Ruiz", "Hern\xE1ndez", "D\xEDaz", "Moreno", "Mu\xF1oz"],
      cities: [
        { city: "Madrid", postal: ["28004", "28005", "28010", "28012", "28013", "28015", "28045"] },
        { city: "Barcelona", postal: ["08001", "08010", "08012", "08015", "08025", "08037"] },
        { city: "Valencia", postal: ["46001", "46004", "46005", "46010", "46021"] },
        { city: "Sevilla", postal: ["41001", "41003", "41010", "41011"] },
        { city: "Bilbao", postal: ["48001", "48005", "48007", "48009"] },
        { city: "M\xE1laga", postal: ["29001", "29002", "29012", "29016"] }
      ]
    }],
    address(r, c) {
      const line1 = r.pick(["Calle Mayor", "Calle de Alcal\xE1", "Avenida de la Constituci\xF3n", "Calle Real", "Calle del Sol", "Calle Nueva", "Calle San Juan", "Calle de la Paz", "Avenida del Puerto", "Calle Cervantes"]) + " " + r.int(1, 120);
      const line2 = r.bool(0.7) ? r.int(1, 8) + ".\xBA " + r.pick(["A", "B", "C", "D", "izda.", "dcha."]) : "";
      const postalCode = r.pick(c.postal);
      return { line1, line2, locality: c.city, region: "", postalCode, formatted: `${line1}${line2 ? ", " + line2 : ""}, ${postalCode} ${c.city}` };
    },
    phone: (r) => "6" + r.digits(2) + " " + r.digits(3) + " " + r.digits(3),
    emailDomains: ["gmail.com", "hotmail.es", "outlook.es", "yahoo.es"],
    cuisines: ["italian", "japanese", "french", "mexican"]
  },
  "es-MX": {
    country: "M\xE9xico",
    countryCode: "MX",
    currency: "MXN",
    fx: 18,
    priceLevel: 0.45,
    units: "conventional",
    nameOrder: "western",
    surnameStyle: "double-es",
    regions: [{
      given: {
        f: ["Sof\xEDa", "Valentina", "Regina", "Mar\xEDa Jos\xE9", "Camila", "Ximena", "Renata", "Fernanda", "Daniela", "Guadalupe", "Itzel", "Andrea"],
        m: ["Santiago", "Mateo", "Sebasti\xE1n", "Leonardo", "Emiliano", "Diego", "Jos\xE9 Luis", "Miguel \xC1ngel", "Juan Carlos", "Alejandro", "Luis", "Jorge"]
      },
      family: ["Hern\xE1ndez", "Garc\xEDa", "Mart\xEDnez", "L\xF3pez", "Gonz\xE1lez", "P\xE9rez", "Rodr\xEDguez", "S\xE1nchez", "Ram\xEDrez", "Cruz", "Flores", "G\xF3mez", "Morales", "V\xE1zquez", "Reyes", "Jim\xE9nez"],
      cities: [
        { city: "Ciudad de M\xE9xico", region: "CDMX", lada: "55", colonias: [["Roma Norte", "06700"], ["Condesa", "06140"], ["Coyoac\xE1n", "04000"], ["Polanco", "11560"], ["Narvarte", "03020"], ["Del Valle", "03100"]] },
        { city: "Guadalajara", region: "Jal.", lada: "33", colonias: [["Providencia", "44630"], ["Americana", "44160"], ["Chapalita", "45040"]] },
        { city: "Monterrey", region: "N.L.", lada: "81", colonias: [["Centro", "64000"], ["Obispado", "64060"], ["Mitras Centro", "64460"]] },
        { city: "Puebla", region: "Pue.", lada: "222", colonias: [["Centro", "72000"], ["La Paz", "72160"]] }
      ]
    }],
    address(r, c) {
      const [col, cp] = r.pick(c.colonias);
      const line1 = r.pick(["Calle Durango", "Av. Insurgentes Sur", "Calle Morelos", "Av. Ju\xE1rez", "Calle Hidalgo", "Av. Revoluci\xF3n", "Calle 5 de Mayo", "Calle Zaragoza", "Calle Guerrero", "Av. Universidad"]) + " " + r.int(10, 1890) + (r.bool(0.4) ? ", Int. " + r.int(1, 12) : "");
      return { line1, line2: "Col. " + col, locality: c.city, region: c.region, postalCode: cp, formatted: `${line1}, Col. ${col}, ${cp} ${c.city}, ${c.region}` };
    },
    phone: (r, c) => "+52 " + c.lada + " " + (c.lada.length === 2 ? r.digits(4) + " " + r.digits(4) : r.digits(3) + " " + r.digits(4)),
    emailDomains: ["gmail.com", "hotmail.com", "outlook.com", "yahoo.com.mx"],
    cuisines: ["mexican", "japanese", "italian", "american-diner"]
  },
  "pt-BR": {
    country: "Brasil",
    countryCode: "BR",
    currency: "BRL",
    fx: 5.5,
    priceLevel: 0.45,
    units: "conventional",
    nameOrder: "western",
    surnameStyle: "double-pt",
    regions: [{
      given: {
        f: ["Helena", "Alice", "Laura", "Maria Alice", "Valentina", "Helo\xEDsa", "Maria Clara", "Manuela", "J\xFAlia", "Beatriz", "Ana Clara", "Gabriela"],
        m: ["Miguel", "Arthur", "Gael", "Heitor", "Theo", "Davi", "Gabriel", "Bernardo", "Samuel", "Jo\xE3o Pedro", "Pedro Henrique", "Lucas"]
      },
      family: ["Silva", "Santos", "Oliveira", "Souza", "Rodrigues", "Ferreira", "Alves", "Pereira", "Lima", "Gomes", "Costa", "Ribeiro", "Martins", "Carvalho", "Almeida", "Lopes"],
      cities: [
        { city: "S\xE3o Paulo", region: "SP", ddd: "11", bairros: [["Pinheiros", "05422"], ["Vila Madalena", "05433"], ["Moema", "04077"], ["Bela Vista", "01310"]] },
        { city: "Rio de Janeiro", region: "RJ", ddd: "21", bairros: [["Copacabana", "22070"], ["Botafogo", "22250"], ["Tijuca", "20511"], ["Laranjeiras", "22240"]] },
        { city: "Belo Horizonte", region: "MG", ddd: "31", bairros: [["Savassi", "30140"], ["Lourdes", "30170"]] },
        { city: "Curitiba", region: "PR", ddd: "41", bairros: [["Batel", "80420"], ["\xC1gua Verde", "80240"]] },
        { city: "Recife", region: "PE", ddd: "81", bairros: [["Boa Viagem", "51020"], ["Casa Forte", "52061"]] }
      ]
    }],
    address(r, c) {
      const [bairro, cep5] = r.pick(c.bairros);
      const line1 = r.pick(["Rua das Flores", "Rua S\xE3o Jos\xE9", "Rua Sete de Setembro", "Rua XV de Novembro", "Avenida Brasil", "Rua Tiradentes", "Rua Dom Pedro II", "Rua Santos Dumont", "Rua Harmonia", "Alameda Santos"]) + ", " + r.int(10, 2400);
      const line2 = r.bool(0.5) ? "apto " + r.int(1, 25) + r.pick(["1", "2", "3", "4"]) : "";
      const postalCode = cep5 + "-" + r.digits(3);
      return { line1, line2, locality: c.city, region: c.region, postalCode, formatted: `${line1}${line2 ? ", " + line2 : ""} \u2013 ${bairro}, ${c.city} \u2013 ${c.region}, ${postalCode}` };
    },
    phone: (r, c) => `(${c.ddd}) 9${r.digits(4)}-${r.digits(4)}`,
    emailDomains: ["gmail.com", "hotmail.com", "outlook.com", "uol.com.br", "bol.com.br"],
    cuisines: ["japanese", "italian", "american-diner", "lebanese"]
  },
  "ja-JP": {
    country: "\u65E5\u672C",
    countryCode: "JP",
    currency: "JPY",
    fx: 150,
    priceLevel: 0.5,
    units: "conventional",
    nameOrder: "eastern",
    surnameStyle: "single",
    regions: [{
      given: {
        f: [["\u967D\u8475", "Himari"], ["\u51DB", "Rin"], ["\u7D50\u83DC", "Yuna"], ["\u82BD\u4F9D", "Mei"], ["\u8475", "Aoi"], ["\u7D2C", "Tsumugi"], ["\u3055\u304F\u3089", "Sakura"], ["\u7F8E\u54B2", "Misaki"], ["\u8389\u5B50", "Riko"], ["\u82B1", "Hana"], ["\u611B", "Ai"], ["\u5F69\u82B1", "Ayaka"]],
        m: [["\u967D\u7FD4", "Haruto"], ["\u84EE", "Ren"], ["\u6E4A", "Minato"], ["\u5927\u7FD4", "Hiroto"], ["\u60A0\u771F", "Yuma"], ["\u98AF\u592A", "Sota"], ["\u6A39", "Itsuki"], ["\u7FD4\u592A", "Shota"], ["\u5065\u592A", "Kenta"], ["\u62D3\u6D77", "Takumi"], ["\u5927\u8F1D", "Daiki"], ["\u84BC", "Aoi"]]
      },
      family: [["\u4F50\u85E4", "Sato"], ["\u9234\u6728", "Suzuki"], ["\u9AD8\u6A4B", "Takahashi"], ["\u7530\u4E2D", "Tanaka"], ["\u4F0A\u85E4", "Ito"], ["\u6E21\u8FBA", "Watanabe"], ["\u5C71\u672C", "Yamamoto"], ["\u4E2D\u6751", "Nakamura"], ["\u5C0F\u6797", "Kobayashi"], ["\u52A0\u85E4", "Kato"], ["\u5409\u7530", "Yoshida"], ["\u5C71\u7530", "Yamada"]],
      cities: [
        { city: "Tokyo", native: "\u6771\u4EAC\u90FD", landline: "03", wards: [["\u6E0B\u8C37\u533A", "Shibuya-ku", "\u795E\u5BAE\u524D", "Jingumae", "150-0001"], ["\u6E0B\u8C37\u533A", "Shibuya-ku", "\u6075\u6BD4\u5BFF", "Ebisu", "150-0013"], ["\u4E16\u7530\u8C37\u533A", "Setagaya-ku", "\u4E09\u8ED2\u8336\u5C4B", "Sangenjaya", "154-0024"], ["\u76EE\u9ED2\u533A", "Meguro-ku", "\u4E2D\u76EE\u9ED2", "Nakameguro", "153-0061"], ["\u65B0\u5BBF\u533A", "Shinjuku-ku", "\u9AD8\u7530\u99AC\u5834", "Takadanobaba", "169-0075"]] },
        { city: "Osaka", native: "\u5927\u962A\u5E9C\u5927\u962A\u5E02", landline: "06", wards: [["\u5317\u533A", "Kita-ku", "\u6885\u7530", "Umeda", "530-0001"], ["\u4E2D\u592E\u533A", "Chuo-ku", "\u5FC3\u658E\u6A4B\u7B4B", "Shinsaibashisuji", "542-0085"]] },
        { city: "Yokohama", native: "\u795E\u5948\u5DDD\u770C\u6A2A\u6D5C\u5E02", landline: "045", wards: [["\u897F\u533A", "Nishi-ku", "\u307F\u306A\u3068\u307F\u3089\u3044", "Minatomirai", "220-0012"]] },
        { city: "Fukuoka", native: "\u798F\u5CA1\u770C\u798F\u5CA1\u5E02", landline: "092", wards: [["\u4E2D\u592E\u533A", "Chuo-ku", "\u5929\u795E", "Tenjin", "810-0001"]] },
        { city: "Sapporo", native: "\u5317\u6D77\u9053\u672D\u5E4C\u5E02", landline: "011", wards: [["\u4E2D\u592E\u533A", "Chuo-ku", "\u5927\u901A\u897F", "Odori-nishi", "060-0042"]] }
      ]
    }],
    address(r, c) {
      const [wardJ, wardL, distJ, distL, zip] = r.pick(c.wards);
      const block = `${r.int(1, 5)}-${r.int(1, 30)}-${r.int(1, 20)}`;
      const [bJ, bL] = r.pick([["\u30E1\u30BE\u30F3", "Maison"], ["\u30B3\u30FC\u30DD", "Corpo"], ["\u30CF\u30A4\u30C4", "Heights"], ["\u30D1\u30FC\u30AF\u30CF\u30A6\u30B9", "Park House"]]);
      const room = r.int(1, 9) + pad(r.int(1, 8), 2);
      const native = `\u3012${zip} ${c.native}${wardJ}${distJ}${block} ${bJ}${distJ} ${room}`;
      const line1 = `${bL} ${distL} ${room}, ${block} ${distL}`;
      return { line1, line2: "", locality: `${wardL}, ${c.city}`, region: "", postalCode: zip, formatted: `${line1}, ${wardL}, ${c.city} ${zip}`, native };
    },
    phone: (r) => r.pick(["090", "080", "070"]) + "-" + r.digits(4) + "-" + r.digits(4),
    emailDomains: ["gmail.com", "yahoo.co.jp", "icloud.com", "docomo.ne.jp"],
    cuisines: ["japanese", "italian", "french", "korean"]
  },
  "ko-KR": {
    country: "\uB300\uD55C\uBBFC\uAD6D",
    countryCode: "KR",
    currency: "KRW",
    fx: 1380,
    priceLevel: 0.65,
    units: "conventional",
    nameOrder: "eastern",
    surnameStyle: "single",
    joinNative: "",
    regions: [{
      given: {
        f: [["\uC11C\uC5F0", "Seo-yeon"], ["\uC9C0\uC6B0", "Ji-woo"], ["\uD558\uC724", "Ha-yoon"], ["\uBBFC\uC11C", "Min-seo"], ["\uC218\uC544", "Su-a"], ["\uC9C0\uBBFC", "Ji-min"], ["\uC608\uC740", "Ye-eun"], ["\uCC44\uC6D0", "Chae-won"], ["\uB2E4\uC740", "Da-eun"], ["\uC720\uC9C4", "Yu-jin"]],
        m: [["\uBBFC\uC900", "Min-jun"], ["\uC11C\uC900", "Seo-jun"], ["\uB3C4\uC724", "Do-yun"], ["\uC608\uC900", "Ye-jun"], ["\uC2DC\uC6B0", "Si-woo"], ["\uD558\uC900", "Ha-jun"], ["\uC9C0\uD638", "Ji-ho"], ["\uC900\uC11C", "Jun-seo"], ["\uD604\uC6B0", "Hyun-woo"], ["\uD0DC\uC724", "Tae-yoon"]]
      },
      family: [["\uAE40", "Kim"], ["\uC774", "Lee"], ["\uBC15", "Park"], ["\uCD5C", "Choi"], ["\uC815", "Jung"], ["\uAC15", "Kang"], ["\uC870", "Cho"], ["\uC724", "Yoon"], ["\uC7A5", "Jang"], ["\uC784", "Lim"], ["\uD55C", "Han"]],
      cities: [
        { city: "Seoul", native: "\uC11C\uC6B8\uD2B9\uBCC4\uC2DC", roads: [["\uAC15\uB0A8\uAD6C", "Gangnam-gu", "\uD14C\uD5E4\uB780\uB85C", "Teheran-ro", "06"], ["\uB9C8\uD3EC\uAD6C", "Mapo-gu", "\uC640\uC6B0\uC0B0\uB85C", "Wausan-ro", "04"], ["\uC885\uB85C\uAD6C", "Jongno-gu", "\uC728\uACE1\uB85C", "Yulgok-ro", "03"], ["\uC131\uB3D9\uAD6C", "Seongdong-gu", "\uC131\uC218\uC774\uB85C", "Seongsui-ro", "04"], ["\uC6A9\uC0B0\uAD6C", "Yongsan-gu", "\uC774\uD0DC\uC6D0\uB85C", "Itaewon-ro", "04"]] },
        { city: "Busan", native: "\uBD80\uC0B0\uAD11\uC5ED\uC2DC", roads: [["\uD574\uC6B4\uB300\uAD6C", "Haeundae-gu", "\uD574\uC6B4\uB300\uB85C", "Haeundae-ro", "48"], ["\uC218\uC601\uAD6C", "Suyeong-gu", "\uAD11\uC548\uD574\uBCC0\uB85C", "Gwanganhaebyeon-ro", "48"]] }
      ]
    }],
    address(r, c) {
      const [guK, guL, roadK, roadL, pre] = r.pick(c.roads);
      const num = r.int(1, 420);
      const unit = r.int(1, 25) + pad(r.int(1, 9), 2);
      const zip = pre + r.digits(3);
      const native = `${c.native} ${guK} ${roadK} ${num}, ${unit}\uD638 (${zip})`;
      const line1 = `${unit}, ${num} ${roadL}`;
      return { line1, line2: "", locality: `${guL}, ${c.city}`, region: "", postalCode: zip, formatted: `${line1}, ${guL}, ${c.city} ${zip}`, native };
    },
    phone: (r) => "010-" + r.digits(4) + "-" + r.digits(4),
    emailDomains: ["naver.com", "gmail.com", "daum.net", "kakao.com"],
    cuisines: ["korean", "japanese", "italian", "american-diner"]
  },
  "zh-CN": {
    country: "\u4E2D\u56FD",
    countryCode: "CN",
    currency: "CNY",
    fx: 7.2,
    priceLevel: 0.45,
    units: "si",
    nameOrder: "eastern",
    surnameStyle: "single",
    joinNative: "",
    regions: [{
      given: {
        f: [["\u79C0\u82F1", "Xiuying"], ["\u9759", "Jing"], ["\u4E3D", "Li"], ["\u654F", "Min"], ["\u5A77", "Ting"], ["\u96EA", "Xue"], ["\u6B23\u6021", "Xinyi"], ["\u6893\u6DB5", "Zihan"], ["\u96E8\u6850", "Yutong"], ["\u8BD7\u6DB5", "Shihan"]],
        m: [["\u4F1F", "Wei"], ["\u5F3A", "Qiang"], ["\u78CA", "Lei"], ["\u519B", "Jun"], ["\u6D0B", "Yang"], ["\u6D69\u7136", "Haoran"], ["\u5B50\u8F69", "Zixuan"], ["\u5B87\u8F69", "Yuxuan"], ["\u4FCA\u6770", "Junjie"], ["\u660E", "Ming"]]
      },
      family: [["\u738B", "Wang"], ["\u674E", "Li"], ["\u5F20", "Zhang"], ["\u5218", "Liu"], ["\u9648", "Chen"], ["\u6768", "Yang"], ["\u9EC4", "Huang"], ["\u8D75", "Zhao"], ["\u5434", "Wu"], ["\u5468", "Zhou"], ["\u5F90", "Xu"], ["\u5B59", "Sun"]],
      cities: [
        { city: "Beijing", native: "\u5317\u4EAC\u5E02", roads: [["\u671D\u9633\u533A", "Chaoyang District", "\u5EFA\u56FD\u8DEF", "Jianguo Rd", "100022"], ["\u6D77\u6DC0\u533A", "Haidian District", "\u4E2D\u5173\u6751\u5927\u8857", "Zhongguancun St", "100080"]] },
        { city: "Shanghai", native: "\u4E0A\u6D77\u5E02", roads: [["\u5F90\u6C47\u533A", "Xuhui District", "\u8861\u5C71\u8DEF", "Hengshan Rd", "200031"], ["\u6D66\u4E1C\u65B0\u533A", "Pudong New Area", "\u4E16\u7EAA\u5927\u9053", "Century Ave", "200120"]] },
        { city: "Shenzhen", native: "\u5E7F\u4E1C\u7701\u6DF1\u5733\u5E02", roads: [["\u5357\u5C71\u533A", "Nanshan District", "\u6DF1\u5357\u5927\u9053", "Shennan Blvd", "518057"]] },
        { city: "Chengdu", native: "\u56DB\u5DDD\u7701\u6210\u90FD\u5E02", roads: [["\u9526\u6C5F\u533A", "Jinjiang District", "\u6625\u7199\u8DEF", "Chunxi Rd", "610021"]] }
      ]
    }],
    address(r, c) {
      const [dK, dL, rK, rL, zip] = r.pick(c.roads);
      const no = r.int(1, 999), unit = r.int(1, 6), room = r.int(2, 32) + pad(r.int(1, 8), 2);
      const native = `${c.native}${dK}${rK}${no}\u53F7${unit}\u5355\u5143${room}\u5BA4`;
      const line1 = `Rm ${room}, Unit ${unit}, No. ${no} ${rL}`;
      return { line1, line2: "", locality: `${dL}, ${c.city}`, region: "", postalCode: zip, formatted: `${line1}, ${dL}, ${c.city} ${zip}`, native };
    },
    phone: (r) => "1" + r.pick(["3", "5", "7", "8", "9"]) + r.digits(1) + " " + r.digits(4) + " " + r.digits(4),
    emailDomains: ["qq.com", "163.com", "126.com", "foxmail.com"],
    numericEmail: "qq.com",
    cuisines: ["chinese", "japanese", "korean", "italian"]
  },
  "ar-EG": {
    country: "\u0645\u0635\u0631",
    countryCode: "EG",
    currency: "EGP",
    fx: 50,
    priceLevel: 0.25,
    units: "conventional",
    nameOrder: "western",
    surnameStyle: "patronymic-ar",
    rtl: true,
    regions: [{
      given: {
        f: [["\u0641\u0627\u0637\u0645\u0629", "Fatma"], ["\u0645\u0631\u064A\u0645", "Mariam"], ["\u0646\u0648\u0631", "Nour"], ["\u0633\u0627\u0631\u0629", "Sara"], ["\u0647\u0628\u0629", "Heba"], ["\u064A\u0627\u0633\u0645\u064A\u0646", "Yasmin"], ["\u0645\u0646\u0649", "Mona"], ["\u0631\u0646\u0627", "Rana"], ["\u062F\u064A\u0646\u0627", "Dina"], ["\u0622\u064A\u0629", "Aya"], ["\u0633\u0644\u0645\u0649", "Salma"]],
        m: [["\u0645\u062D\u0645\u062F", "Mohamed"], ["\u0623\u062D\u0645\u062F", "Ahmed"], ["\u0645\u062D\u0645\u0648\u062F", "Mahmoud"], ["\u0645\u0635\u0637\u0641\u0649", "Mostafa"], ["\u0639\u0645\u0631", "Omar"], ["\u064A\u0648\u0633\u0641", "Youssef"], ["\u062E\u0627\u0644\u062F", "Khaled"], ["\u0643\u0631\u064A\u0645", "Karim"], ["\u0637\u0627\u0631\u0642", "Tarek"], ["\u062D\u0633\u0646", "Hassan"], ["\u0625\u0628\u0631\u0627\u0647\u064A\u0645", "Ibrahim"], ["\u0639\u0644\u064A", "Ali"]]
      },
      family: [["\u062D\u0633\u0646", "Hassan"], ["\u0627\u0644\u0633\u064A\u062F", "El-Sayed"], ["\u0639\u0628\u062F \u0627\u0644\u0644\u0647", "Abdallah"], ["\u0625\u0628\u0631\u0627\u0647\u064A\u0645", "Ibrahim"], ["\u0633\u0627\u0644\u0645", "Salem"], ["\u0645\u0646\u0635\u0648\u0631", "Mansour"], ["\u0627\u0644\u0634\u0631\u064A\u0641", "El-Sherif"], ["\u0641\u0627\u0631\u0648\u0642", "Farouk"], ["\u0639\u062B\u0645\u0627\u0646", "Osman"], ["\u0631\u0645\u0636\u0627\u0646", "Ramadan"]],
      cities: [
        { city: "Cairo", native: "\u0627\u0644\u0642\u0627\u0647\u0631\u0629", areas: [["\u0627\u0644\u0632\u0645\u0627\u0644\u0643", "Zamalek", "11211", [["\u0634\u0627\u0631\u0639 \u0634\u062C\u0631\u0629 \u0627\u0644\u062F\u0631", "Shagaret El Dor St"], ["\u0634\u0627\u0631\u0639 \u0662\u0666 \u064A\u0648\u0644\u064A\u0648", "26th of July St"]]], ["\u0627\u0644\u0645\u0639\u0627\u062F\u064A", "Maadi", "11431", [["\u0634\u0627\u0631\u0639 \u0669", "Road 9"], ["\u0634\u0627\u0631\u0639 \u0627\u0644\u0646\u0635\u0631", "El Nasr St"]]], ["\u0645\u0635\u0631 \u0627\u0644\u062C\u062F\u064A\u062F\u0629", "Heliopolis", "11341", [["\u0634\u0627\u0631\u0639 \u0627\u0644\u0645\u064A\u0631\u063A\u0646\u064A", "El Merghany St"], ["\u0634\u0627\u0631\u0639 \u0628\u063A\u062F\u0627\u062F", "Baghdad St"]]]] },
        { city: "Giza", native: "\u0627\u0644\u062C\u064A\u0632\u0629", areas: [["\u0627\u0644\u062F\u0642\u064A", "Dokki", "12311", [["\u0634\u0627\u0631\u0639 \u0627\u0644\u062A\u062D\u0631\u064A\u0631", "Tahrir St"], ["\u0634\u0627\u0631\u0639 \u0645\u0635\u062F\u0642", "Mossadak St"]]]] },
        { city: "Alexandria", native: "\u0627\u0644\u0625\u0633\u0643\u0646\u062F\u0631\u064A\u0629", areas: [["\u0633\u0645\u0648\u062D\u0629", "Smouha", "21615", [["\u0634\u0627\u0631\u0639 \u0641\u0648\u0632\u064A \u0645\u0639\u0627\u0630", "Fawzy Moaz St"]]], ["\u0631\u0634\u062F\u064A", "Roushdy", "21529", [["\u0637\u0631\u064A\u0642 \u0627\u0644\u062D\u0631\u064A\u0629", "El Horreya Rd"]]]] }
      ]
    }],
    address(r, c) {
      const [aA, aL, zip, streets] = r.pick(c.areas);
      const [sA, sL] = r.pick(streets);
      const n2 = r.int(1, 90), apt = r.int(1, 30);
      const native = `${toEastern(n2)} ${sA}\u060C \u0634\u0642\u0629 ${toEastern(apt)}\u060C ${aA}\u060C ${c.native}`;
      const line1 = `${n2} ${sL}, Apt ${apt}`;
      return { line1, line2: "", locality: `${aL}, ${c.city}`, region: "", postalCode: zip, formatted: `${line1}, ${aL}, ${c.city} ${zip}`, native };
    },
    phone: (r) => "+20 1" + r.pick(["0", "1", "2", "5"]) + " " + r.digits(4) + " " + r.digits(4),
    emailDomains: ["gmail.com", "yahoo.com", "hotmail.com", "outlook.com"],
    cuisines: ["lebanese", "italian", "american-diner", "turkish"]
  },
  "en-PK": {
    country: "Pakistan",
    countryCode: "PK",
    currency: "PKR",
    fx: 280,
    priceLevel: 0.22,
    units: "conventional",
    nameOrder: "western",
    surnameStyle: "single",
    muhammadPrefix: 0.2,
    regions: [
      {
        name: "Punjab / Islamabad",
        given: { f: ["Ayesha", "Fatima", "Zainab", "Maryam", "Hira", "Mahnoor", "Iqra", "Amna", "Noor", "Hania", "Areeba", "Mehwish"], m: ["Ahmed", "Hamza", "Bilal", "Usman", "Hassan", "Zain", "Saad", "Umar", "Faisal", "Asad", "Shahzaib", "Talha"] },
        family: ["Butt", "Chaudhry", "Malik", "Awan", "Sheikh", "Mirza", "Raja", "Abbasi", "Bajwa", "Cheema", "Gondal", "Iqbal"],
        cities: [
          { city: "Lahore", areas: [["Gulberg III", "54660", "house"], ["Model Town", "54700", "house"], ["DHA Phase 5", "54792", "dha"], ["Johar Town", "54782", "house"]] },
          { city: "Islamabad", areas: [["F-7/2", "44000", "sector"], ["G-11/3", "44000", "sector"], ["E-11/4", "44000", "sector"]] },
          { city: "Faisalabad", areas: [["Peoples Colony", "38000", "house"], ["Madina Town", "38000", "house"]] }
        ]
      },
      {
        name: "Sindh",
        given: { f: ["Sana", "Sadia", "Rabia", "Hina", "Anum", "Kiran", "Saba", "Fiza", "Mahira", "Aiman", "Sidra"], m: ["Ali", "Kashif", "Faraz", "Danish", "Adnan", "Imran", "Rizwan", "Owais", "Junaid", "Taha", "Shoaib"] },
        family: ["Siddiqui", "Qureshi", "Rizvi", "Hashmi", "Memon", "Soomro", "Ansari", "Naqvi", "Zaidi", "Baloch", "Jafri"],
        cities: [
          { city: "Karachi", areas: [["Clifton Block 5", "75600", "flat"], ["Gulshan-e-Iqbal Block 13-D", "75300", "flat"], ["DHA Phase 6", "75500", "dha"], ["PECHS Block 2", "75400", "flat"]] },
          { city: "Hyderabad", areas: [["Latifabad Unit 7", "71000", "house"], ["Qasimabad", "71000", "house"]] }
        ]
      },
      {
        name: "Khyber Pakhtunkhwa",
        given: { f: ["Mahjabeen", "Gulalai", "Palwasha", "Zarmina", "Shazia", "Bushra", "Laila", "Nazia"], m: ["Wali", "Arbab", "Sher", "Zubair", "Ihsan", "Gul", "Aimal", "Junaid", "Shahid"] },
        family: ["Khan", "Afridi", "Yousafzai", "Khattak", "Durrani", "Mohmand", "Bangash", "Orakzai", "Shinwari"],
        cities: [
          { city: "Peshawar", areas: [["Hayatabad Phase 3", "25100", "house"], ["University Town", "25000", "house"]] }
        ]
      }
    ],
    address(r, c) {
      const [area, zip, kind] = r.pick(c.areas);
      let line1;
      if (kind === "sector") line1 = `House ${r.int(1, 80)}, Street ${r.int(1, 60)}`;
      else if (kind === "flat") line1 = `Flat ${r.pick(["A", "B", "C"])}-${r.int(1, 9)}0${r.int(1, 4)}, ${r.pick(["Al-Habib", "Rufi", "Saima", "Noman", "Falaknaz"])} ${r.pick(["Heights", "Towers", "Residency", "Arcade"])}`;
      else if (kind === "dha") line1 = `${r.int(1, 300)}-${r.pick(["A", "B", "C", "J", "K"])}, Street ${r.int(1, 40)}`;
      else line1 = `House ${r.int(1, 250)}-${r.pick(["A", "B", "C", "D", "E"])}`;
      return { line1, line2: area, locality: c.city, region: "", postalCode: zip, formatted: `${line1}, ${area}, ${c.city} ${zip}` };
    },
    // Jazz 300–309, Zong 310–319, Ufone 330–339, Telenor 340–349
    phone: (r) => "03" + r.pick(["0", "1", "3", "4"]) + r.digits(1) + "-" + r.digits(7),
    emailDomains: ["gmail.com", "yahoo.com", "hotmail.com", "outlook.com"],
    cuisines: ["pakistani", "chinese", "italian", "american-diner"]
  },
  "en-IN": {
    country: "India",
    countryCode: "IN",
    currency: "INR",
    fx: 85,
    priceLevel: 0.25,
    units: "conventional",
    nameOrder: "western",
    surnameStyle: "single",
    regions: [
      {
        name: "North",
        given: { f: ["Aadhya", "Ananya", "Priya", "Saanvi", "Riya", "Neha", "Simran", "Kavita", "Pallavi", "Tanvi"], m: ["Aarav", "Rohan", "Rahul", "Vivek", "Arjun", "Kabir", "Aditya", "Harpreet", "Nikhil", "Varun"] },
        family: ["Sharma", "Gupta", "Singh", "Verma", "Kapoor", "Malhotra", "Agarwal", "Chauhan", "Saxena", "Bhatia"],
        cities: [
          { city: "New Delhi", state: "Delhi", areas: [["Hauz Khas", "110016"], ["Lajpat Nagar", "110024"], ["Dwarka Sector 10", "110075"]] },
          { city: "Gurugram", state: "Haryana", areas: [["DLF Phase 3", "122002"], ["Sector 56", "122011"]] },
          { city: "Jaipur", state: "Rajasthan", areas: [["Malviya Nagar", "302017"], ["C-Scheme", "302001"]] }
        ]
      },
      {
        name: "South",
        given: { f: ["Kavya", "Lakshmi", "Sneha", "Divya", "Meera", "Anjali", "Keerthana", "Swathi", "Deepa", "Nandini"], m: ["Karthik", "Arjun", "Vignesh", "Sai", "Pranav", "Suresh", "Harish", "Venkat", "Rajesh", "Abhishek"] },
        family: ["Iyer", "Reddy", "Nair", "Rao", "Menon", "Pillai", "Krishnan", "Subramanian", "Naidu", "Hegde"],
        cities: [
          { city: "Bengaluru", state: "Karnataka", areas: [["Indiranagar", "560038"], ["Koramangala", "560034"], ["HSR Layout", "560102"]] },
          { city: "Chennai", state: "Tamil Nadu", areas: [["Adyar", "600020"], ["T. Nagar", "600017"]] },
          { city: "Hyderabad", state: "Telangana", areas: [["Banjara Hills", "500034"], ["Gachibowli", "500032"]] },
          { city: "Kochi", state: "Kerala", areas: [["Kakkanad", "682030"], ["Panampilly Nagar", "682036"]] }
        ]
      },
      {
        name: "West",
        given: { f: ["Pooja", "Riya", "Isha", "Shruti", "Mitali", "Janhavi", "Khushi", "Dhara"], m: ["Ishaan", "Siddharth", "Omkar", "Parth", "Yash", "Nirav", "Aniket", "Tejas"] },
        family: ["Patel", "Desai", "Joshi", "Kulkarni", "Shah", "Deshpande", "Mehta", "Patil", "Gokhale", "Parikh"],
        cities: [
          { city: "Mumbai", state: "Maharashtra", areas: [["Bandra West", "400050"], ["Andheri East", "400069"], ["Powai", "400076"]] },
          { city: "Pune", state: "Maharashtra", areas: [["Kothrud", "411038"], ["Baner", "411045"]] },
          { city: "Ahmedabad", state: "Gujarat", areas: [["Navrangpura", "380009"], ["Satellite", "380015"]] }
        ]
      },
      {
        name: "East",
        given: { f: ["Ishita", "Ananya", "Sreya", "Moumita", "Debolina", "Tanushree", "Paromita"], m: ["Sourav", "Arnab", "Ritwik", "Subhajit", "Anirban", "Debashish", "Sayan"] },
        family: ["Mukherjee", "Banerjee", "Chatterjee", "Das", "Bose", "Ghosh", "Sen", "Dutta", "Chakraborty", "Roy"],
        cities: [
          { city: "Kolkata", state: "West Bengal", areas: [["Salt Lake Sector V", "700091"], ["Ballygunge", "700019"], ["New Town", "700156"]] },
          { city: "Bhubaneswar", state: "Odisha", areas: [["Saheed Nagar", "751007"]] }
        ]
      }
    ],
    address(r, c) {
      const [area, pin] = r.pick(c.areas);
      const n2 = r.int(1, 24);
      const ord = (k) => k + (k % 10 === 1 && k !== 11 ? "st" : k % 10 === 2 && k !== 12 ? "nd" : k % 10 === 3 && k !== 13 ? "rd" : "th");
      const line1 = `Flat ${r.int(1, 12)}0${r.int(1, 6)}, ${r.pick(["Sai", "Lotus", "Shanti", "Sunrise", "Green Park", "Krishna", "Silver Oak", "Ganga"])} ${r.pick(["Residency", "Apartments", "Enclave", "Heights", "Towers"])}`;
      const line2 = r.pick([`${ord(n2)} Cross Road`, `${ord(n2)} Main Road`, "Station Road", "MG Road", "Link Road", "Ring Road"]) + ", " + area;
      return { line1, line2, locality: c.city, region: c.state, postalCode: pin, formatted: `${line1}, ${line2}, ${c.city}, ${c.state} ${pin}` };
    },
    phone: (r) => "+91 " + r.pick(["9", "8", "7", "6"]) + r.digits(4) + " " + r.digits(5),
    emailDomains: ["gmail.com", "yahoo.co.in", "outlook.com", "rediffmail.com"],
    cuisines: ["indian", "chinese", "italian", "american-diner"]
  },
  "en-NG": {
    country: "Nigeria",
    countryCode: "NG",
    currency: "NGN",
    fx: 1550,
    priceLevel: 0.3,
    units: "conventional",
    nameOrder: "western",
    surnameStyle: "single",
    regions: [
      {
        name: "Yoruba (South-West)",
        given: { f: ["Funmilayo", "Temitope", "Adeola", "Bukola", "Titilayo", "Yetunde", "Damilola", "Folake", "Omolara", "Morenike"], m: ["Babatunde", "Olumide", "Adewale", "Ayodele", "Oluwafemi", "Kayode", "Segun", "Oluwaseun", "Gbenga", "Tobiloba"] },
        family: ["Adeyemi", "Ogunleye", "Adebayo", "Olawale", "Ogunbiyi", "Akinola", "Balogun", "Oyelaran", "Adeleke", "Fashola"],
        cities: [
          { city: "Lagos", areas: [["Lekki Phase 1", "106104", ["Admiralty Way", "Fola Osibo Road", "Bisola Durosinmi-Etti Drive"]], ["Ikeja GRA", "100271", ["Isaac John Street", "Joel Ogunnaike Street"]], ["Yaba", "101245", ["Herbert Macaulay Way", "Commercial Avenue"]], ["Surulere", "101283", ["Bode Thomas Street", "Adeniran Ogunsanya Street"]]] },
          { city: "Ibadan", areas: [["Bodija", "200284", ["Awolowo Avenue", "Bodija Road"]]] }
        ]
      },
      {
        name: "Igbo (South-East)",
        given: { f: ["Chiamaka", "Adaeze", "Ngozi", "Chioma", "Ifeoma", "Nneka", "Amarachi", "Ebere", "Obiageli", "Chinwe"], m: ["Chinedu", "Emeka", "Obinna", "Chukwuemeka", "Ikechukwu", "Nnamdi", "Kelechi", "Uchenna", "Somto", "Ebuka"] },
        family: ["Okafor", "Okonkwo", "Eze", "Nwosu", "Obi", "Okeke", "Nwachukwu", "Chukwu", "Onuoha", "Udeh"],
        cities: [
          { city: "Enugu", areas: [["Independence Layout", "400102", ["Chime Avenue", "Nza Street"]]] },
          { city: "Owerri", areas: [["New Owerri", "460281", ["Wetheral Road", "Okigwe Road"]]] }
        ]
      },
      {
        name: "Hausa (North)",
        given: { f: ["Aisha", "Hauwa", "Zainab", "Fatima", "Hadiza", "Amina", "Maryam", "Halima", "Khadija"], m: ["Abubakar", "Ibrahim", "Musa", "Usman", "Sani", "Aminu", "Yusuf", "Bello", "Shehu", "Nasir"] },
        family: ["Abubakar", "Bello", "Ibrahim", "Musa", "Danjuma", "Lawal", "Mohammed", "Sani", "Yusuf", "Garba"],
        cities: [
          { city: "Kano", areas: [["Nassarawa GRA", "700233", ["Race Course Road", "Bompai Road"]]] },
          { city: "Kaduna", areas: [["Barnawa", "800282", ["Kachia Road", "Narayi Road"]]] }
        ]
      }
    ],
    address(r, c) {
      const [area, zip, streets] = r.pick(c.areas);
      const line1 = (r.bool(0.4) ? "Plot " : "") + r.int(1, 120) + " " + r.pick(streets);
      return { line1, line2: area, locality: c.city, region: "", postalCode: zip, formatted: `${line1}, ${area}, ${c.city} ${zip}` };
    },
    phone: (r) => "0" + r.pick(["803", "806", "813", "816", "703", "706", "903", "805", "807", "809"]) + " " + r.digits(3) + " " + r.digits(4),
    emailDomains: ["gmail.com", "yahoo.com", "outlook.com"],
    cuisines: ["nigerian", "chinese", "american-diner", "lebanese"]
  },
  "tr-TR": {
    country: "T\xFCrkiye",
    countryCode: "TR",
    currency: "TRY",
    fx: 38,
    priceLevel: 0.4,
    units: "conventional",
    nameOrder: "western",
    surnameStyle: "single",
    regions: [{
      given: {
        f: ["Zeynep", "Elif", "Defne", "Eyl\xFCl", "Asel", "Azra", "Ecrin", "Nehir", "Ay\u015Fe", "Fatma", "Merve", "Esra"],
        m: ["Yusuf", "Alparslan", "Eymen", "\xD6mer", "Mustafa", "Ahmet", "Mehmet", "Emir", "Kerem", "Burak", "Can", "Mert"]
      },
      family: ["Y\u0131lmaz", "Kaya", "Demir", "\u015Eahin", "\xC7elik", "Y\u0131ld\u0131z", "Y\u0131ld\u0131r\u0131m", "\xD6zt\xFCrk", "Ayd\u0131n", "\xD6zdemir", "Arslan", "Do\u011Fan", "K\u0131l\u0131\xE7", "Aslan", "\xC7etin", "Kara"],
      cities: [
        { city: "\u0130stanbul", districts: [["Kad\u0131k\xF6y", "Cafera\u011Fa", "34710", ["Moda Caddesi", "Dr. Esat I\u015F\u0131k Caddesi"]], ["Be\u015Fikta\u015F", "Sinanpa\u015Fa", "34353", ["Ihlamurdere Caddesi", "Ortabah\xE7e Caddesi"]], ["Beyo\u011Flu", "Cihangir", "34433", ["Akarsu Yoku\u015Fu", "Susam Sokak"]]] },
        { city: "Ankara", districts: [["\xC7ankaya", "K\u0131z\u0131lay", "06420", ["Atat\xFCrk Bulvar\u0131", "Konur Sokak"]]] },
        { city: "\u0130zmir", districts: [["Konak", "Alsancak", "35220", ["K\u0131br\u0131s \u015Eehitleri Caddesi", "Talatpa\u015Fa Bulvar\u0131"]]] },
        { city: "Antalya", districts: [["Muratpa\u015Fa", "\u015Eirinyal\u0131", "07160", ["Lara Caddesi", "Tekelio\u011Flu Caddesi"]]] }
      ]
    }],
    address(r, c) {
      const [ilce, mah, zip, streets] = r.pick(c.districts);
      const line1 = `${mah} Mah. ${r.pick(streets)} No: ${r.int(1, 180)} D: ${r.int(1, 24)}`;
      return { line1, line2: "", locality: `${ilce}/${c.city}`, region: "", postalCode: zip, formatted: `${line1}, ${zip} ${ilce}/${c.city}` };
    },
    phone: (r) => "0" + r.pick(["532", "533", "535", "542", "544", "505", "506", "555"]) + " " + r.digits(3) + " " + r.digits(2) + " " + r.digits(2),
    emailDomains: ["gmail.com", "hotmail.com", "outlook.com", "yandex.com"],
    cuisines: ["turkish", "italian", "japanese", "american-diner"]
  }
};
var LOCALE_CODES = Object.keys(LOCALES);
function getLocale(code) {
  const l = LOCALES[code] || LOCALES[Object.keys(LOCALES).find((k) => k.toLowerCase() === String(code).toLowerCase())];
  if (!l) throw new Error(`Unknown locale "${code}". Try one of: ${LOCALE_CODES.join(", ")}`);
  return Object.assign({ code: LOCALE_CODES.find((k) => LOCALES[k] === l) }, l);
}

// src/data/cuisines.js
var CUISINES = {
  italian: {
    label: "Italian",
    main: 24,
    names: ["Trattoria Da Lucia", "Osteria Sette", "La Lanterna", "Il Forno di Marco", "Bottega Rossa", "Cucina Nonna Pia"],
    sections: [
      ["Antipasti", 0.6, [
        ["Burrata", "Heirloom tomatoes, basil oil, sea salt", "v gf", 1],
        ["Arancini", "Saffron risotto, mozzarella heart, marinara", "v", 0.8],
        ["Carpaccio di manzo", "Shaved beef, rocket, Parmigiano, lemon", "gf", 1.1],
        ["Fritto misto", "Calamari, prawns, courgette, lemon aioli", "", 1.1]
      ]],
      ["Primi & Secondi", 1, [
        ["Cacio e pepe", "Tonnarelli, Pecorino Romano, black pepper", "v", 0.85],
        ["Rigatoni all\u2019amatriciana", "Guanciale, San Marzano tomato, pecorino", "", 0.9],
        ["Tagliatelle al rag\xF9", "Slow-cooked beef & pork rag\xF9, Parmigiano", "", 1],
        ["Risotto ai funghi", "Porcini, thyme, aged Parmigiano", "v gf", 1],
        ["Pizza Margherita", "San Marzano, fior di latte, basil", "v", 0.75],
        ["Saltimbocca alla romana", "Veal, prosciutto, sage, white wine", "gf", 1.3],
        ["Branzino al forno", "Whole sea bass, lemon, capers, olives", "gf", 1.45]
      ]],
      ["Dolci", 0.45, [
        ["Tiramis\xF9", "Savoiardi, espresso, mascarpone, cocoa", "v", 1],
        ["Panna cotta", "Vanilla bean, berry compote", "v gf", 0.9],
        ["Cannoli siciliani", "Ricotta, pistachio, candied orange", "v", 1]
      ]],
      ["Bevande", 0.22, [
        ["Espresso", "", "vg gf", 0.6],
        ["Aperol spritz", "", "vg gf", 2.2],
        ["Limonata", "House-made", "vg gf", 1]
      ]]
    ]
  },
  japanese: {
    label: "Japanese",
    main: 18,
    names: ["Izakaya Tora", "Sakura-tei", "Kanda Shokud\u014D", "Hanabi", "Ramen Kaze", "Yakitori Hoshi"],
    sections: [
      ["\u524D\u83DC Small plates", 0.45, [
        ["Edamame", "Steamed soybeans, sea salt", "vg gf", 0.6, "\u679D\u8C46"],
        ["Karaage", "Soy-ginger fried chicken, Kewpie mayo, lemon", "", 1.1, "\u5510\u63DA\u3052"],
        ["Agedashi tofu", "Crisp tofu, dashi, grated daikon, bonito", "", 1, "\u63DA\u3052\u51FA\u3057\u8C46\u8150"],
        ["Gyoza", "Pork & cabbage dumplings, chilli oil", "", 1, "\u9903\u5B50"]
      ]],
      ["Mains", 1, [
        ["Tonkotsu ramen", "Pork-bone broth, chashu, ajitama egg, nori", "", 1, "\u8C5A\u9AA8\u30E9\u30FC\u30E1\u30F3"],
        ["Oyakodon", "Chicken & egg over rice, mitsuba", "", 0.8, "\u89AA\u5B50\u4E3C"],
        ["Tendon", "Prawn & vegetable tempura over rice, tare", "", 0.95, "\u5929\u4E3C"],
        ["Katsu curry", "Panko pork cutlet, Japanese curry, rice", "", 0.95, "\u30AB\u30C4\u30AB\u30EC\u30FC"],
        ["Salmon shioyaki set", "Salt-grilled salmon, rice, miso soup, pickles", "gf", 1.05, "\u9BAD\u306E\u5869\u713C\u304D\u5B9A\u98DF"],
        ["Sushi moriawase", "Chef's 8-piece nigiri selection", "gf", 1.6, "\u5BFF\u53F8\u76DB\u308A\u5408\u308F\u305B"]
      ]],
      ["\u7518\u5473 Sweets", 0.4, [
        ["Matcha ice cream", "Uji matcha", "v gf", 0.9, "\u62B9\u8336\u30A2\u30A4\u30B9"],
        ["Dorayaki", "Red-bean pancake sandwich", "v", 1, "\u3069\u3089\u713C\u304D"]
      ]],
      ["Drinks", 0.3, [
        ["Draft beer", "", "vg", 1.1, "\u751F\u30D3\u30FC\u30EB"],
        ["Highball", "Japanese whisky & soda", "vg gf", 1.1, "\u30CF\u30A4\u30DC\u30FC\u30EB"],
        ["Green tea", "Refills welcome", "vg gf", 0.4, "\u7DD1\u8336"]
      ]]
    ]
  },
  pakistani: {
    label: "Pakistani",
    main: 18,
    names: ["Lahori Karahi House", "Anarkali Tikka Corner", "Dera Daastan", "Nihari Ghar", "Peshawari Chapli Point", "Gawalmandi Kitchen"],
    sections: [
      ["Starters", 0.45, [
        ["Samosa chaat", "Crushed samosa, chickpeas, tamarind, yoghurt", "v", 0.9],
        ["Chicken seekh kebab", "Charcoal-grilled, mint chutney, onion rings", "gf s", 1.2],
        ["Fish pakora", "Lahori-style, ajwain batter, chaat masala", "s", 1.3],
        ["Aloo tikki", "Spiced potato patties, imli chutney", "v gf", 0.7]
      ]],
      ["Mains", 1, [
        ["Chicken karahi", "Tomato, green chilli, ginger, finished in the wok (half)", "gf s", 1],
        ["Mutton nihari", "Slow-cooked overnight, bone marrow, ginger julienne", "s", 1.2],
        ["Sindhi biryani", "Spiced rice, potato, aloo bukhara", "s", 0.85],
        ["Haleem", "Wheat, lentils & shredded beef, fried onion, lemon", "", 0.8],
        ["Chapli kebab", "Peshawari minced beef, pomegranate seeds, tomato", "s", 0.75],
        ["Palak paneer", "Spinach, cottage cheese, garlic tarka", "v gf", 0.75],
        ["Daal chawal", "Yellow daal, jeera rice, salad", "vg gf", 0.55]
      ]],
      ["Tandoor & sides", 0.25, [
        ["Garlic naan", "", "v", 0.8],
        ["Roghni naan", "Sesame, milk-brushed", "v", 0.8],
        ["Raita", "", "v gf", 0.6]
      ]],
      ["Desserts", 0.4, [
        ["Gulab jamun", "Warm, rose syrup", "v", 0.8],
        ["Kheer", "Rice pudding, cardamom, pistachio", "v gf", 0.9],
        ["Gajar ka halwa", "Carrot, khoya, ghee", "v gf", 1]
      ]],
      ["Drinks", 0.2, [
        ["Doodh patti chai", "", "v gf", 0.6],
        ["Lassi", "Sweet or salted", "v gf", 1],
        ["Mint margarita", "Mint & lemon, no alcohol", "vg gf", 1.1]
      ]]
    ]
  },
  mexican: {
    label: "Mexican",
    main: 16,
    names: ["Taquer\xEDa El G\xFCero", "La Cocina de Do\xF1a Mari", "Fonda Xochimilco", "El Fog\xF3n", "Cantina La Paloma", "Antojitos Lupita"],
    sections: [
      ["Para empezar", 0.6, [
        ["Guacamole con totopos", "Hass avocado, serrano, lime, fresh chips", "vg gf", 1],
        ["Elote", "Grilled corn, crema, cotija, taj\xEDn", "v gf", 0.6],
        ["Queso fundido", "Melted Oaxaca cheese, chorizo, tortillas", "gf", 1.1],
        ["Ceviche de pescado", "Lime-cured fish, tomato, cilantro, tostadas", "gf", 1.2]
      ]],
      ["Platos fuertes", 1, [
        ["Tacos al pastor", "Spit-roasted pork, pineapple, onion, cilantro (3)", "gf", 0.75],
        ["Enchiladas verdes", "Chicken, salsa verde, crema, queso fresco", "gf", 0.95],
        ["Mole poblano", "Chicken in 20-ingredient mole, sesame, rice", "gf", 1.15],
        ["Cochinita pibil", "Achiote pork, pickled red onion, habanero", "gf s", 1],
        ["Pozole rojo", "Hominy, pork, guajillo, radish, oregano", "gf", 0.95],
        ["Chiles en nogada", "Poblano, picadillo, walnut sauce, pomegranate", "gf", 1.35]
      ]],
      ["Postres", 0.45, [
        ["Churros con chocolate", "Cinnamon sugar, Mexican hot chocolate", "v", 1],
        ["Flan napolitano", "Cajeta caramel", "v gf", 0.85],
        ["Pastel de tres leches", "", "v", 1]
      ]],
      ["Bebidas", 0.22, [
        ["Agua de horchata", "", "v gf", 0.9],
        ["Agua de jamaica", "", "vg gf", 0.9],
        ["Michelada", "Beer, lime, chile, Clamato", "gf s", 1.6],
        ["Caf\xE9 de olla", "Piloncillo, cinnamon", "vg gf", 0.8]
      ]]
    ]
  },
  french: {
    label: "French",
    main: 28,
    names: ["Le Petit Zinc", "Bistrot Marguerite", "Chez Lulu", "Le Comptoir du March\xE9", "Brasserie Lafayette", "Caf\xE9 des Tilleuls"],
    sections: [
      ["Entr\xE9es", 0.5, [
        ["Soupe \xE0 l\u2019oignon gratin\xE9e", "Beef broth, Comt\xE9 crouton", "", 1],
        ["Escargots de Bourgogne", "Six snails, garlic-parsley butter", "gf", 1.2],
        ["\u0152uf mayonnaise", "Champion of the bistro classics", "v gf", 0.6],
        ["P\xE2t\xE9 de campagne", "Cornichons, toasted pain de campagne", "", 0.9]
      ]],
      ["Plats", 1, [
        ["Steak frites", "Bavette, sauce au poivre, hand-cut fries", "gf", 1.15],
        ["Confit de canard", "Duck leg, pommes sarladaises, fris\xE9e", "gf", 1.1],
        ["Moules marini\xE8res", "White wine, shallots, parsley, frites", "", 0.9],
        ["B\u0153uf bourguignon", "Braised in red Burgundy, lardons, mushrooms", "gf", 1.1],
        ["Croque-monsieur", "Ham, b\xE9chamel, Comt\xE9, green salad", "", 0.6],
        ["Quiche lorraine", "Lardons, cr\xE8me fra\xEEche, green salad", "", 0.65]
      ]],
      ["Desserts", 0.4, [
        ["Cr\xE8me br\xFBl\xE9e", "Tahitian vanilla", "v gf", 1],
        ["Tarte Tatin", "Cr\xE8me fra\xEEche", "v", 1.05],
        ["Mousse au chocolat", "Valrhona", "v gf", 0.95]
      ]],
      ["Boissons", 0.18, [
        ["Caf\xE9 cr\xE8me", "", "v gf", 0.9],
        ["Verre de vin rouge", "C\xF4tes du Rh\xF4ne", "vg gf", 2],
        ["Kir", "Aligot\xE9 & cassis", "vg gf", 1.8]
      ]]
    ]
  },
  korean: {
    label: "Korean",
    main: 20,
    names: ["Hanok Kitchen", "Seoul Sikdang", "Mapo Galbi", "Halmeoni\u2019s Table", "Gangnam Pocha", "Bapsang"],
    sections: [
      ["Small plates", 0.55, [
        ["Kimchi-jeon", "Crisp kimchi pancake, soy-vinegar dip", "v s", 1, "\uAE40\uCE58\uC804"],
        ["Tteokbokki", "Chewy rice cakes, gochujang, fish cake", "s", 0.9, "\uB5A1\uBCF6\uC774"],
        ["Japchae", "Sweet-potato glass noodles, vegetables, sesame", "v gf", 1.05, "\uC7A1\uCC44"]
      ]],
      ["Mains", 1, [
        ["Dolsot bibimbap", "Rice, seasoned vegetables, egg, gochujang, stone pot", "v", 0.85, "\uB3CC\uC1A5\uBE44\uBE54\uBC25"],
        ["Kimchi-jjigae", "Aged kimchi, pork, tofu stew, rice", "s", 0.75, "\uAE40\uCE58\uCC0C\uAC1C"],
        ["Bulgogi", "Soy-marinated beef, onion, rice, banchan", "", 1.1, "\uBD88\uACE0\uAE30"],
        ["Yangnyeom chicken", "Double-fried, sweet & spicy glaze (half)", "s", 1, "\uC591\uB150\uCE58\uD0A8"],
        ["Samgyeopsal", "Grilled pork belly, ssam, ssamjang (2 ppl min.)", "gf", 1.3, "\uC0BC\uACB9\uC0B4"],
        ["Sundubu-jjigae", "Silken tofu stew, clams, egg", "s gf", 0.75, "\uC21C\uB450\uBD80\uCC0C\uAC1C"]
      ]],
      ["Dessert", 0.45, [
        ["Patbingsu", "Shaved milk ice, red bean, injeolmi", "v", 1.4, "\uD325\uBE59\uC218"],
        ["Hotteok", "Brown-sugar filled pancake", "v", 0.6, "\uD638\uB5A1"]
      ]],
      ["Drinks", 0.25, [
        ["Soju", "Bottle", "vg", 1.6, "\uC18C\uC8FC"],
        ["Makgeolli", "Rice wine, bowl", "vg", 1.5, "\uB9C9\uAC78\uB9AC"],
        ["Sikhye", "Sweet rice punch", "vg gf", 0.7, "\uC2DD\uD61C"]
      ]]
    ]
  },
  lebanese: {
    label: "Lebanese",
    main: 20,
    names: ["Beit Teta", "Al Mina", "Bab Sharqi", "Cedars Mezze House", "Sitti Nour", "Leila\u2019s Kitchen"],
    sections: [
      ["Cold mezze", 0.45, [
        ["Hummus", "Tahini, lemon, olive oil", "vg gf", 0.9],
        ["Baba ghanoush", "Smoked aubergine, pomegranate", "vg gf", 0.95],
        ["Fattoush", "Sumac, radish, toasted pita", "vg", 1],
        ["Tabbouleh", "Parsley, bulgur, tomato, lemon", "vg", 1]
      ]],
      ["Hot mezze", 0.55, [
        ["Falafel", "Tahini sauce, pickles", "vg", 0.9],
        ["Kibbeh", "Bulgur & beef croquettes, pine nuts", "", 1.05],
        ["Halloumi", "Grilled, za\u2019atar, honey", "v gf", 1]
      ]],
      ["Grills", 1, [
        ["Shish taouk", "Garlic-marinated chicken, toum, fries", "gf", 0.9],
        ["Lamb kofta", "Parsley, onion, seven spice", "gf", 1],
        ["Mixed grill", "Taouk, kofta, lamb skewers, for sharing", "gf", 1.6],
        ["Mujadara", "Lentils, rice, crispy onions", "vg gf", 0.6]
      ]],
      ["Sweets", 0.4, [
        ["Knafeh", "Warm cheese, semolina, orange-blossom syrup", "v", 1.1],
        ["Baklava", "Pistachio, filo", "v", 0.8],
        ["Mouhalabieh", "Milk pudding, rose water", "v gf", 0.8]
      ]],
      ["Drinks", 0.2, [["Mint lemonade", "", "vg gf", 1], ["Ayran", "", "v gf", 0.7], ["Arabic coffee", "Cardamom", "vg gf", 0.7]]]
    ]
  },
  indian: {
    label: "Indian",
    main: 19,
    names: ["Saffron & Spice", "Dilli Darbar", "Udupi Sagar", "Mumbai Tiffin Co.", "The Chai Room", "Malabar Coast"],
    sections: [
      ["Starters", 0.45, [
        ["Paneer tikka", "Tandoor-charred, mint chutney", "v gf", 1.1],
        ["Onion bhaji", "Gram-flour fritters", "vg gf", 0.8],
        ["Chicken 65", "Chennai-style, curry leaf, chilli", "s", 1.1],
        ["Pani puri", "Tamarind water, potato, chickpeas", "vg", 0.7]
      ]],
      ["Mains", 1, [
        ["Butter chicken", "Murgh makhani, tomato, butter, fenugreek", "gf", 1],
        ["Lamb rogan josh", "Kashmiri chilli, fennel", "gf s", 1.1],
        ["Hyderabadi dum biryani", "Goat, saffron rice, mirchi ka salan", "s", 1.15],
        ["Kerala fish curry", "Coconut, kokum, curry leaf", "gf s", 1.05],
        ["Masala dosa", "Potato masala, sambar, coconut chutney", "vg gf", 0.65],
        ["Chana masala", "Chickpeas, amchur", "vg gf", 0.7],
        ["Dal makhani", "Black lentils, slow-cooked", "v gf", 0.75]
      ]],
      ["Breads & rice", 0.22, [["Butter naan", "", "v", 0.8], ["Garlic naan", "", "v", 0.9], ["Jeera rice", "", "vg gf", 0.9]]],
      ["Desserts", 0.38, [["Gulab jamun", "", "v", 0.8], ["Rasmalai", "Saffron milk", "v gf", 1], ["Mango kulfi", "", "v gf", 0.9]]],
      ["Drinks", 0.2, [["Masala chai", "", "v gf", 0.6], ["Mango lassi", "", "v gf", 1.1], ["Nimbu pani", "Fresh lime soda", "vg gf", 0.8]]]
    ]
  },
  chinese: {
    label: "Chinese",
    main: 18,
    names: ["Shu Garden", "Golden Lotus", "Lao Chengdu Kitchen", "Jade Garden", "Little Dumpling House", "Old Hutong Kitchen"],
    sections: [
      ["Cold dishes & dumplings", 0.5, [
        ["Mouthwatering chicken", "Chilli oil, Sichuan pepper, peanuts", "s gf", 1.1, "\u53E3\u6C34\u9E21"],
        ["Smashed cucumber", "Garlic, black vinegar", "vg", 0.7, "\u62CD\u9EC4\u74DC"],
        ["Xiaolongbao", "Pork soup dumplings (8)", "", 1.2, "\u5C0F\u7B3C\u5305"],
        ["Scallion pancake", "", "v", 0.8, "\u8471\u6CB9\u997C"]
      ]],
      ["Mains", 1, [
        ["Mapo tofu", "Silken tofu, minced beef, doubanjiang", "s", 0.8, "\u9EBB\u5A46\u8C46\u8150"],
        ["Kung pao chicken", "Peanuts, dried chillies", "s", 0.9, "\u5BAB\u4FDD\u9E21\u4E01"],
        ["Water-boiled fish", "Sea bass, chilli oil, Sichuan pepper", "s", 1.4, "\u6C34\u716E\u9C7C"],
        ["Peking duck (half)", "Pancakes, scallion, cucumber, hoisin", "", 2.2, "\u5317\u4EAC\u70E4\u9E2D"],
        ["Yuxiang eggplant", "Garlic, chilli, black vinegar", "vg s", 0.8, "\u9C7C\u9999\u8304\u5B50"],
        ["Lanzhou beef noodles", "Hand-pulled, clear broth", "", 0.75, "\u5170\u5DDE\u725B\u8089\u9762"],
        ["Yangzhou fried rice", "", "", 0.7, "\u626C\u5DDE\u7092\u996D"]
      ]],
      ["Dessert", 0.4, [["Mango pudding", "", "v gf", 0.9, "\u8292\u679C\u5E03\u4E01"], ["Black sesame tangyuan", "", "vg", 0.9, "\u829D\u9EBB\u6C64\u5706"]]],
      ["Drinks", 0.18, [["Jasmine tea", "Pot", "vg gf", 1, "\u8309\u8389\u82B1\u8336"], ["Sour plum drink", "", "vg gf", 0.9, "\u9178\u6885\u6C64"], ["Tsingtao", "", "vg", 1.6, "\u9752\u5C9B\u5564\u9152"]]]
    ]
  },
  "american-diner": {
    label: "American diner",
    main: 16,
    names: ["Rosie\u2019s Diner", "The Blue Plate", "Sunny Side Grill", "Route 9 Diner", "Lou\u2019s Luncheonette", "Starlite Diner"],
    sections: [
      ["Starters", 0.65, [
        ["Buffalo wings", "Blue cheese, celery", "gf s", 1.1],
        ["Loaded potato skins", "Cheddar, bacon, sour cream", "gf", 0.95],
        ["Mozzarella sticks", "Marinara", "v", 0.85],
        ["Chili cheese fries", "", "", 0.9]
      ]],
      ["Plates", 1, [
        ["Classic cheeseburger", "Two smashed patties, American cheese, pickles, fries", "", 1],
        ["Buttermilk pancakes", "Short stack, maple syrup, whipped butter", "v", 0.7],
        ["Chicken & waffles", "Hot honey, pickles", "", 1.1],
        ["Reuben", "Corned beef, sauerkraut, Swiss, rye", "", 1.05],
        ["Club sandwich", "Turkey, bacon, lettuce, tomato", "", 0.95],
        ["Mac & cheese", "Baked, three cheeses", "v", 0.8],
        ["Cobb salad", "", "gf", 0.95]
      ]],
      ["Pie & shakes", 0.5, [["Apple pie \xE0 la mode", "", "v", 1], ["Milkshake", "Vanilla, chocolate or strawberry", "v gf", 1.1], ["New York cheesecake", "", "v", 1.05]]],
      ["Drinks", 0.2, [["Bottomless coffee", "", "vg gf", 1], ["Root beer float", "", "v gf", 1.6], ["Fresh lemonade", "", "vg gf", 1.1]]]
    ]
  },
  nigerian: {
    label: "Nigerian",
    main: 18,
    names: ["Mama Put Kitchen", "Iya Kemi Buka", "Jollof & Co.", "Ofada Hut", "The Suya Spot", "Nkwobi House"],
    sections: [
      ["Small chops", 0.45, [
        ["Suya", "Yaji-spiced grilled beef, onion, tomato", "gf s", 1.1],
        ["Puff-puff", "Sweet fried dough (6)", "v", 0.6],
        ["Moi moi", "Steamed bean pudding, egg, fish", "gf", 0.8],
        ["Asun", "Peppered smoked goat", "gf s", 1.3]
      ]],
      ["Mains", 1, [
        ["Party jollof & chicken", "Smoky jollof rice, fried plantain, coleslaw", "s gf", 1],
        ["Egusi & pounded yam", "Melon-seed soup, spinach, assorted meat", "gf", 1.1],
        ["Ofe onugbu & fufu", "Bitterleaf soup, cocoyam, stockfish", "gf", 1.1],
        ["Goat meat pepper soup", "Uziza, scent leaf, utazi", "gf s", 1],
        ["Amala, ewedu & gbegiri", "With beef stew", "gf", 0.9],
        ["Ofada rice & ayamase", "Green pepper \u201Cdesigner\u201D stew, assorted", "s gf", 1.05]
      ]],
      ["Sides", 0.25, [["Dodo", "Fried ripe plantain", "vg gf", 0.9], ["Extra meat", "Beef, goat or ponmo", "gf", 1.1]]],
      ["Drinks", 0.18, [["Zobo", "Hibiscus, ginger, pineapple", "vg gf", 0.8], ["Chapman", "", "vg gf", 1.3], ["Kunu", "Millet drink", "vg gf", 0.7], ["Palm wine", "Fresh, by the bottle", "vg gf", 1.4]]]
    ]
  },
  turkish: {
    label: "Turkish",
    main: 18,
    names: ["Sofra Ocakba\u015F\u0131", "Usta Kebap Salonu", "K\xF6fteci Kemal", "Lokanta Moda", "Adana Ate\u015F", "Pide Salonu Ege"],
    sections: [
      ["Ba\u015Flang\u0131\xE7lar", 0.45, [
        ["Mercimek \xE7orbas\u0131", "Red lentil soup, lemon, chilli butter", "v", 0.7],
        ["Sigara b\xF6re\u011Fi", "Feta & parsley filo rolls", "v", 0.9],
        ["Ezme", "Spicy tomato & pepper dip", "vg gf s", 0.8],
        ["Midye dolma", "Spiced rice-stuffed mussels (6)", "gf", 1.1]
      ]],
      ["Ana yemekler", 1, [
        ["\u0130skender kebap", "D\xF6ner, tomato butter, yoghurt, pide", "", 1.15],
        ["Adana kebap", "Hand-minced spicy lamb, bulgur, grilled pepper", "gf s", 1.05],
        ["Lahmacun", "Thin flatbread, spiced lamb, parsley, lemon", "", 0.4],
        ["Kar\u0131\u015F\u0131k pide", "Ka\u015Far, sucuk, minced beef, egg", "", 0.7],
        ["Mant\u0131", "Tiny dumplings, garlic yoghurt, chilli butter", "", 0.85],
        ["H\xFCnk\xE2r be\u011Fendi", "Lamb stew on smoked aubergine pur\xE9e", "gf", 1.2]
      ]],
      ["Tatl\u0131lar", 0.4, [["K\xFCnefe", "Hot shredded pastry, cheese, syrup, pistachio", "v", 1.1], ["F\u0131st\u0131kl\u0131 baklava", "Gaziantep pistachio", "v", 1], ["S\xFCtla\xE7", "Baked rice pudding", "v gf", 0.75]]],
      ["\u0130\xE7ecekler", 0.15, [["\xC7ay", "", "vg gf", 0.5], ["Ayran", "", "v gf", 0.8], ["T\xFCrk kahvesi", "", "vg gf", 1], ["Rak\u0131", "Single, with water & ice", "vg", 3]]]
    ]
  }
};
var CUISINE_CODES = Object.keys(CUISINES);

// src/data/aviation.js
var AIRPORTS = {
  JFK: ["New York", "US", 40.6413, -73.7781, "America/New_York", "John F. Kennedy Intl"],
  EWR: ["Newark", "US", 40.6895, -74.1745, "America/New_York", "Newark Liberty Intl"],
  BOS: ["Boston", "US", 42.3656, -71.0096, "America/New_York", "Logan Intl"],
  ATL: ["Atlanta", "US", 33.6407, -84.4277, "America/New_York", "Hartsfield\u2013Jackson"],
  MIA: ["Miami", "US", 25.7959, -80.287, "America/New_York", "Miami Intl"],
  ORD: ["Chicago", "US", 41.9742, -87.9073, "America/Chicago", "O'Hare Intl"],
  DFW: ["Dallas\u2013Fort Worth", "US", 32.8998, -97.0403, "America/Chicago", "DFW Intl"],
  DEN: ["Denver", "US", 39.8561, -104.6737, "America/Denver", "Denver Intl"],
  LAX: ["Los Angeles", "US", 33.9416, -118.4085, "America/Los_Angeles", "Los Angeles Intl"],
  SFO: ["San Francisco", "US", 37.6213, -122.379, "America/Los_Angeles", "San Francisco Intl"],
  SEA: ["Seattle", "US", 47.4502, -122.3088, "America/Los_Angeles", "Seattle\u2013Tacoma Intl"],
  YYZ: ["Toronto", "CA", 43.6777, -79.6248, "America/Toronto", "Pearson Intl"],
  MEX: ["Mexico City", "MX", 19.4361, -99.0719, "America/Mexico_City", "Benito Ju\xE1rez Intl"],
  GRU: ["S\xE3o Paulo", "BR", -23.4356, -46.4731, "America/Sao_Paulo", "Guarulhos Intl"],
  LHR: ["London", "GB", 51.47, -0.4543, "Europe/London", "Heathrow"],
  MAN: ["Manchester", "GB", 53.365, -2.2728, "Europe/London", "Manchester"],
  CDG: ["Paris", "FR", 49.0097, 2.5479, "Europe/Paris", "Charles de Gaulle"],
  AMS: ["Amsterdam", "NL", 52.3105, 4.7683, "Europe/Amsterdam", "Schiphol"],
  FRA: ["Frankfurt", "DE", 50.0379, 8.5622, "Europe/Berlin", "Frankfurt"],
  MUC: ["Munich", "DE", 48.3537, 11.775, "Europe/Berlin", "Munich"],
  MAD: ["Madrid", "ES", 40.4983, -3.5676, "Europe/Madrid", "Adolfo Su\xE1rez Madrid\u2013Barajas"],
  BCN: ["Barcelona", "ES", 41.2974, 2.0833, "Europe/Madrid", "El Prat"],
  FCO: ["Rome", "IT", 41.8003, 12.2389, "Europe/Rome", "Fiumicino"],
  IST: ["Istanbul", "TR", 41.2753, 28.7519, "Europe/Istanbul", "Istanbul Airport"],
  CAI: ["Cairo", "EG", 30.1219, 31.4056, "Africa/Cairo", "Cairo Intl"],
  LOS: ["Lagos", "NG", 6.5774, 3.3212, "Africa/Lagos", "Murtala Muhammed Intl"],
  ADD: ["Addis Ababa", "ET", 8.9779, 38.7993, "Africa/Addis_Ababa", "Bole Intl"],
  NBO: ["Nairobi", "KE", -1.3192, 36.9278, "Africa/Nairobi", "Jomo Kenyatta Intl"],
  JNB: ["Johannesburg", "ZA", -26.1367, 28.2411, "Africa/Johannesburg", "O. R. Tambo Intl"],
  DXB: ["Dubai", "AE", 25.2532, 55.3657, "Asia/Dubai", "Dubai Intl"],
  AUH: ["Abu Dhabi", "AE", 24.4331, 54.6511, "Asia/Dubai", "Zayed Intl"],
  DOH: ["Doha", "QA", 25.2731, 51.6081, "Asia/Qatar", "Hamad Intl"],
  KHI: ["Karachi", "PK", 24.9065, 67.1608, "Asia/Karachi", "Jinnah Intl"],
  LHE: ["Lahore", "PK", 31.5216, 74.4036, "Asia/Karachi", "Allama Iqbal Intl"],
  ISB: ["Islamabad", "PK", 33.5491, 72.8256, "Asia/Karachi", "Islamabad Intl"],
  DEL: ["Delhi", "IN", 28.5562, 77.1, "Asia/Kolkata", "Indira Gandhi Intl"],
  BOM: ["Mumbai", "IN", 19.0896, 72.8656, "Asia/Kolkata", "Chhatrapati Shivaji Maharaj Intl"],
  BLR: ["Bengaluru", "IN", 13.1986, 77.7066, "Asia/Kolkata", "Kempegowda Intl"],
  SIN: ["Singapore", "SG", 1.3644, 103.9915, "Asia/Singapore", "Changi"],
  BKK: ["Bangkok", "TH", 13.69, 100.7501, "Asia/Bangkok", "Suvarnabhumi"],
  HKG: ["Hong Kong", "HK", 22.308, 113.9185, "Asia/Hong_Kong", "Hong Kong Intl"],
  PEK: ["Beijing", "CN", 40.0799, 116.6031, "Asia/Shanghai", "Capital Intl"],
  PVG: ["Shanghai", "CN", 31.1443, 121.8083, "Asia/Shanghai", "Pudong Intl"],
  ICN: ["Seoul", "KR", 37.4602, 126.4407, "Asia/Seoul", "Incheon Intl"],
  HND: ["Tokyo", "JP", 35.5494, 139.7798, "Asia/Tokyo", "Haneda"],
  NRT: ["Tokyo", "JP", 35.772, 140.3929, "Asia/Tokyo", "Narita Intl"],
  KIX: ["Osaka", "JP", 34.4347, 135.244, "Asia/Tokyo", "Kansai Intl"],
  SYD: ["Sydney", "AU", -33.9399, 151.1753, "Australia/Sydney", "Kingsford Smith"],
  MEL: ["Melbourne", "AU", -37.669, 144.841, "Australia/Melbourne", "Melbourne"],
  AKL: ["Auckland", "NZ", -37.0082, 174.785, "Pacific/Auckland", "Auckland"]
};
var AIRLINES = [
  ["AA", "American Airlines", "US", ["DFW", "ORD", "MIA", "JFK", "LAX"], ["787-9", "777-300ER"]],
  ["DL", "Delta Air Lines", "US", ["ATL", "JFK", "LAX", "SEA", "BOS"], ["A350-900", "A330-900neo"]],
  ["UA", "United Airlines", "US", ["ORD", "EWR", "SFO", "DEN"], ["787-10", "777-300ER"]],
  ["B6", "JetBlue", "US", ["JFK", "BOS"], ["A321LR"]],
  ["AC", "Air Canada", "CA", ["YYZ"], ["787-9"]],
  ["AM", "Aerom\xE9xico", "MX", ["MEX"], ["787-9"]],
  ["LA", "LATAM", "BR", ["GRU"], ["787-9"]],
  ["BA", "British Airways", "GB", ["LHR"], ["A350-1000", "777-300ER", "787-10"]],
  ["VS", "Virgin Atlantic", "GB", ["LHR", "MAN"], ["A350-1000", "787-9"]],
  ["AF", "Air France", "FR", ["CDG"], ["A350-900", "777-300ER"]],
  ["KL", "KLM", "NL", ["AMS"], ["787-10", "777-300ER"]],
  ["LH", "Lufthansa", "DE", ["FRA", "MUC"], ["A350-900", "747-8"]],
  ["IB", "Iberia", "ES", ["MAD"], ["A350-900"]],
  ["AZ", "ITA Airways", "IT", ["FCO"], ["A350-900"]],
  ["TK", "Turkish Airlines", "TR", ["IST"], ["A350-900", "777-300ER"]],
  ["MS", "EgyptAir", "EG", ["CAI"], ["787-9"]],
  ["ET", "Ethiopian Airlines", "ET", ["ADD"], ["A350-900", "787-8"]],
  ["KQ", "Kenya Airways", "KE", ["NBO"], ["787-8"]],
  ["EK", "Emirates", "AE", ["DXB"], ["A380-800", "777-300ER"]],
  ["EY", "Etihad", "AE", ["AUH"], ["787-10", "A350-1000"]],
  ["QR", "Qatar Airways", "QA", ["DOH"], ["A350-1000", "777-300ER"]],
  ["PK", "PIA", "PK", ["KHI", "LHE", "ISB"], ["777-200LR"]],
  ["AI", "Air India", "IN", ["DEL", "BOM"], ["787-8", "777-300ER"]],
  ["6E", "IndiGo", "IN", ["DEL", "BOM", "BLR"], ["A321XLR"]],
  ["SQ", "Singapore Airlines", "SG", ["SIN"], ["A350-900ULR", "A380-800"]],
  ["TG", "Thai Airways", "TH", ["BKK"], ["787-9"]],
  ["CX", "Cathay Pacific", "HK", ["HKG"], ["A350-1000"]],
  ["CA", "Air China", "CN", ["PEK"], ["777-300ER"]],
  ["MU", "China Eastern", "CN", ["PVG"], ["A350-900"]],
  ["KE", "Korean Air", "KR", ["ICN"], ["787-9", "777-300ER"]],
  ["NH", "ANA", "JP", ["HND", "NRT"], ["787-9", "777-300ER"]],
  ["JL", "Japan Airlines", "JP", ["HND", "NRT"], ["A350-1000", "787-9"]],
  ["QF", "Qantas", "AU", ["SYD", "MEL"], ["787-9", "A380-800"]],
  ["NZ", "Air New Zealand", "NZ", ["AKL"], ["787-9"]]
];
var HOME_AIRPORTS = {
  "en-US": ["JFK", "LAX", "ORD", "SFO", "ATL", "SEA", "BOS"],
  "en-GB": ["LHR", "MAN"],
  "fr-FR": ["CDG"],
  "de-DE": ["FRA", "MUC"],
  "es-ES": ["MAD", "BCN"],
  "es-MX": ["MEX"],
  "pt-BR": ["GRU"],
  "ja-JP": ["HND", "NRT", "KIX"],
  "ko-KR": ["ICN"],
  "zh-CN": ["PEK", "PVG"],
  "ar-EG": ["CAI"],
  "en-PK": ["LHE", "KHI", "ISB"],
  "en-IN": ["DEL", "BOM", "BLR"],
  "en-NG": ["LOS"],
  "tr-TR": ["IST"]
};

// src/gen/people.js
var n = (x) => Array.isArray(x) ? { native: x[0], latin: x[1] } : { native: x, latin: x };
function asciiFold(s) {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ı/g, "i").replace(/ß/g, "ss").replace(/ø/g, "o").replace(/æ/g, "ae").replace(/ł/g, "l");
}
function slug(s) {
  return asciiFold(s).toLowerCase().replace(/[^a-z0-9]+/g, "");
}
function makeName(r, loc, region, sex) {
  const given = n(r.pick(region.given[sex]));
  let fam = n(r.pick(region.family));
  let givenLatin = given.latin, givenNative = given.native;
  if (loc.muhammadPrefix && sex === "m" && r.bool(loc.muhammadPrefix)) {
    givenLatin = "Muhammad " + givenLatin;
    givenNative = givenLatin;
  }
  let familyLatin = fam.latin, familyNative = fam.native;
  if (loc.surnameStyle === "double-es") {
    const maternal = n(r.pick(region.family.filter((f) => n(f).latin !== fam.latin)));
    familyLatin = familyNative = `${fam.latin} ${maternal.latin}`;
  } else if (loc.surnameStyle === "double-pt") {
    const maternal = n(r.pick(region.family.filter((f) => n(f).latin !== fam.latin)));
    familyLatin = familyNative = `${maternal.latin} ${fam.latin}`;
  } else if (loc.surnameStyle === "patronymic-ar") {
    const father = n(r.pick(region.given.m));
    familyLatin = `${father.latin} ${fam.latin}`;
    familyNative = `${father.native} ${fam.native}`;
  }
  const eastern = loc.nameOrder === "eastern";
  const joinNative = loc.joinNative !== void 0 ? loc.joinNative : eastern ? "" : " ";
  const fullNative = eastern ? familyNative + (loc.code === "ja-JP" ? " " : joinNative) + givenNative : `${givenNative} ${familyNative}`;
  const fullLatin = eastern ? `${familyLatin} ${givenLatin}` : `${givenLatin} ${familyLatin}`;
  const hasScript = fullNative !== fullLatin;
  const displayName = hasScript ? fullNative : fullLatin;
  const shortName = loc.surnameStyle === "double-es" || loc.surnameStyle === "double-pt" ? `${givenLatin.split(" ")[0]} ${fam.latin}` : eastern ? loc.code === "ja-JP" ? `${familyNative}\u3055\u3093` : fullNative : givenLatin.split(" ")[0];
  const initials = eastern && hasScript ? loc.code === "ko-KR" || loc.code === "zh-CN" ? familyNative : familyNative[0] : (givenLatin[0] + (familyLatin.split(" ").pop()[0] || "")).toUpperCase();
  return {
    givenName: hasScript ? givenNative : givenLatin,
    familyName: hasScript ? familyNative : familyLatin,
    fullName: displayName,
    latinName: fullLatin,
    shortName,
    initials,
    _givenLatin: asciiFold(givenLatin.replace(/^Muhammad /, "").split(" ")[0]),
    _familyLatin: asciiFold(fam.latin)
  };
}
function email(r, loc, nm, safe) {
  let domain = r.pick(loc.emailDomains);
  let local;
  if (loc.numericEmail && domain === loc.numericEmail) {
    local = String(r.int(1e7, 3999999999));
  } else {
    const g = slug(nm._givenLatin), f = slug(nm._familyLatin);
    local = r.pick([`${g}.${f}`, `${g}${f}`, `${g[0]}${f}`, `${g}.${f}${r.int(1, 99)}`, `${g}${r.int(80, 2005)}`, `${f}.${g}`]);
  }
  if (safe) domain = r.pick(["example.com", "example.net", "example.org"]);
  return `${local}@${domain}`;
}
var AVATAR = ["#F97316", "#0EA5E9", "#22C55E", "#A855F7", "#EF4444", "#14B8A6", "#EAB308", "#6366F1", "#EC4899", "#84CC16"];
function person(r, opts = {}) {
  const loc = getLocale(opts.locale || "en-US");
  const region = r.pick(loc.regions);
  const city = r.pick(region.cities);
  const sex = opts.sex || (r.bool() ? "f" : "m");
  const nm = makeName(r, loc, region, sex);
  const age = opts.age || Math.round(Math.min(84, Math.max(18, r.normal(38, 13))));
  const now = new Date(opts.today || Date.now());
  const birth = new Date(Date.UTC(now.getUTCFullYear() - age, r.int(0, 11), r.int(1, 28)));
  const address = loc.address(r, city);
  const { _givenLatin, _familyLatin, ...name } = nm;
  return {
    id: "usr_" + r.digits(6),
    ...name,
    sex,
    age,
    birthDate: birth.toISOString().slice(0, 10),
    email: email(r, loc, nm, opts.safeEmails !== false),
    phone: loc.phone(r, city),
    username: slug(_givenLatin).slice(0, 10) + (r.bool() ? "_" : "") + slug(_familyLatin).slice(0, 6) + (r.bool(0.6) ? r.int(1, 99) : ""),
    avatarColor: r.pick(AVATAR),
    address: { ...address, country: loc.country, countryCode: loc.countryCode },
    city: city.city,
    region: region.name || void 0,
    locale: loc.code
  };
}
function peopleRows(list) {
  return list.map((p) => ({
    fullName: p.fullName,
    latinName: p.latinName,
    givenName: p.givenName,
    familyName: p.familyName,
    shortName: p.shortName,
    initials: p.initials,
    age: p.age,
    birthDate: p.birthDate,
    email: p.email,
    phone: p.phone,
    username: "@" + p.username,
    address: p.address.native || p.address.formatted,
    addressLatin: p.address.formatted,
    city: p.city,
    country: p.address.country,
    avatarColor: p.avatarColor
  }));
}

// src/money.js
var ROUND = {
  USD: (v) => Math.max(1, Math.round(v * 2) / 2) - (v > 8 ? 0.05 : 0),
  // 14.95, 7.50
  GBP: (v) => Math.max(1, Math.round(v * 2) / 2),
  EUR: (v) => Math.max(1, Math.round(v * 2) / 2) - (v > 6 && Math.round(v) % 3 === 0 ? 0.1 : 0),
  // 12,50 / 8,90
  JPY: (v) => Math.max(100, Math.round(v / 10) * 10),
  KRW: (v) => Math.max(1e3, Math.round(v / 500) * 500),
  CNY: (v) => Math.max(5, Math.round(v)),
  MXN: (v) => Math.max(10, Math.round(v / 5) * 5),
  BRL: (v) => Math.max(5, Math.round(v * 10) / 10 - (v > 10 ? 0.1 : 0)),
  INR: (v) => Math.max(20, Math.round(v / 10) * 10),
  PKR: (v) => Math.max(50, Math.round(v / 10) * 10),
  EGP: (v) => Math.max(10, Math.round(v / 5) * 5),
  NGN: (v) => Math.max(200, Math.round(v / 50) * 50),
  TRY: (v) => Math.max(10, Math.round(v / 5) * 5)
};
var FORMAT_LOCALE = { "en-PK": "en-PK", "en-NG": "en-NG", "ar-EG": "ar-EG" };
function localPrice(usd, loc, { applyPriceLevel = true } = {}) {
  const raw = usd * (applyPriceLevel ? loc.priceLevel : 1) * loc.fx;
  const round2 = ROUND[loc.currency] || ((v) => Math.round(v * 100) / 100);
  return Number(round2(raw).toFixed(2));
}
function formatMoney(amount, loc) {
  const zeroDecimals = ["JPY", "KRW", "PKR", "INR", "NGN", "EGP", "TRY", "CNY", "MXN"].includes(loc.currency) && Number.isInteger(amount);
  try {
    return new Intl.NumberFormat(FORMAT_LOCALE[loc.code] || loc.code, {
      style: "currency",
      currency: loc.currency,
      minimumFractionDigits: zeroDecimals ? 0 : 2,
      maximumFractionDigits: zeroDecimals ? 0 : 2
    }).format(amount);
  } catch {
    return `${loc.currency} ${amount}`;
  }
}
function money(usd, loc, opts) {
  const amount = localPrice(usd, loc, opts);
  return { amount, currency: loc.currency, formatted: formatMoney(amount, loc) };
}

// src/gen/menu.js
var TAG_LABEL = { v: "Vegetarian", vg: "Vegan", gf: "Gluten-free", s: "Spicy" };
function menu(r, opts = {}) {
  const loc = getLocale(opts.locale || "en-US");
  const code = opts.cuisine || r.pick(loc.cuisines);
  const c = CUISINES[code];
  if (!c) throw new Error(`Unknown cuisine "${code}". Try one of: ${CUISINE_CODES.join(", ")}`);
  const region = r.pick(loc.regions);
  const city = r.pick(region.cities);
  const per = opts.itemsPerSection || 0;
  const sections = c.sections.map(([name, base, dishes]) => {
    const chosen = per ? r.sample(dishes, Math.min(per, dishes.length)) : dishes;
    return {
      name,
      items: chosen.map(([dish, desc, tags, mult, nativeName]) => {
        const usd = c.main * base * mult * r.float(0.92, 1.08);
        const tagList = tags ? tags.split(" ") : [];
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
  const open = r.pick(["11:00", "11:30", "12:00", "17:00"]);
  const close = r.pick(["22:00", "22:30", "23:00", "00:00"]);
  return {
    restaurant: r.pick(c.names),
    cuisine: code,
    cuisineLabel: c.label,
    locale: loc.code,
    currency: loc.currency,
    address: loc.address(r, city),
    city: city.city,
    phone: loc.phone(r, city),
    hours: `${open}\u2013${close}`,
    rating: Math.round(r.float(3.9, 4.9) * 10) / 10,
    reviewCount: Math.round(Math.exp(r.float(3.5, 7.5))),
    serviceNote: loc.countryCode === "US" ? "A 20% service charge is added for parties of 6 or more." : loc.countryCode === "GB" ? "A discretionary 12.5% service charge will be added to your bill." : loc.countryCode === "JP" ? "\u304A\u901A\u3057 (table charge) applies in the evening." : loc.countryCode === "FR" ? "Prix nets, service compris." : loc.countryCode === "PK" ? "Prices are exclusive of GST." : "",
    sections
  };
}
function menuRows(m) {
  return m.sections.flatMap((s) => s.items.map((i) => ({
    restaurant: m.restaurant,
    section: s.name,
    name: i.name,
    nativeName: i.nativeName || "",
    description: i.description,
    dietary: i.dietary.join(", "),
    price: i.price.formatted,
    amount: i.price.amount,
    currency: i.price.currency
  })));
}

// src/gen/flights.js
var R = 6371;
var rad = (d) => d * Math.PI / 180;
function distanceKm(a, b) {
  const [, , la1, lo1] = AIRPORTS[a];
  const [, , la2, lo2] = AIRPORTS[b];
  const dLa = rad(la2 - la1), dLo = rad(lo2 - lo1);
  const h = Math.sin(dLa / 2) ** 2 + Math.cos(rad(la1)) * Math.cos(rad(la2)) * Math.sin(dLo / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(h)));
}
var dtfCache = {};
function parts(ms, tz) {
  const f = dtfCache[tz] || (dtfCache[tz] = new Intl.DateTimeFormat("en-US", {
    timeZone: tz,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    weekday: "short"
  }));
  const o = {};
  for (const p of f.formatToParts(new Date(ms))) o[p.type] = p.value;
  return o;
}
function offsetMin(ms, tz) {
  const p = parts(ms, tz);
  const asUtc = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute);
  return Math.round((asUtc - Math.floor(ms / 6e4) * 6e4) / 6e4);
}
function zonedToUtc(y, mo, d, h, mi, tz) {
  const guess = Date.UTC(y, mo, d, h, mi);
  let ms = guess - offsetMin(guess, tz) * 6e4;
  ms = guess - offsetMin(ms, tz) * 6e4;
  return ms;
}
function localStamp(ms, tz) {
  const p = parts(ms, tz);
  const off = offsetMin(ms, tz);
  const sign = off >= 0 ? "+" : "-";
  const a = Math.abs(off);
  return {
    date: `${p.year}-${p.month}-${p.day}`,
    time: `${p.hour}:${p.minute}`,
    weekday: p.weekday,
    iso: `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:00${sign}${String(Math.floor(a / 60)).padStart(2, "0")}:${String(a % 60).padStart(2, "0")}`,
    utcOffset: `UTC${sign}${Math.floor(a / 60)}${a % 60 ? ":" + String(a % 60).padStart(2, "0") : ""}`
  };
}
var fmtDuration = (m) => `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, "0")}m`;
var RANGE = { narrow: 6200, "A321LR": 7400, "A321XLR": 8700, wide: 15300, "777-200LR": 15800, "A350-900ULR": 16500 };
var NARROW = ["A320neo", "A321neo", "737-800", "737 MAX 8"];
var TICKET_PREFIX = { AA: "001", DL: "006", UA: "016", BA: "125", AF: "057", KL: "074", LH: "220", TK: "235", EK: "176", QR: "157", SQ: "618", NH: "205", JL: "131", QF: "081", CX: "160", AC: "014", EY: "607", AI: "098", PK: "214", KE: "180", MS: "077", ET: "071" };
var FIRST_CLASS = /* @__PURE__ */ new Set(["EK", "SQ", "AF", "LH", "BA", "JL", "NH", "QR", "EY", "CX", "AA"]);
function maxRange(airline) {
  const fleet = airline[4];
  return Math.max(...fleet.map((t) => RANGE[t] || (/^A3[2]|^737/.test(t) ? RANGE.narrow : RANGE.wide)));
}
function blockMinutes(km, from, to) {
  const speed = km < 800 ? 600 : km < 2500 ? 740 : 830;
  const lonDelta = AIRPORTS[to][3] - AIRPORTS[from][3];
  const eastbound = lonDelta > 0 && lonDelta < 180 || lonDelta < -180;
  const wind = km > 2500 ? eastbound ? 0.95 : 1.07 : 1;
  return Math.round((km / speed * 60 * wind + 25) / 5) * 5;
}
function aircraftFor(r, airline, km) {
  if (km < 4200 && !(airline[4].length === 1 && /A321/.test(airline[4][0]))) return r.pick(NARROW);
  const fitting = airline[4].filter((t) => (RANGE[t] || (/^A321/.test(t) ? RANGE.narrow : RANGE.wide)) >= km);
  return r.pick(fitting.length ? fitting : airline[4]);
}
function planRoute(r, from, to) {
  const d = distanceKm(from, to);
  const sameCountry = AIRPORTS[from][1] === AIRPORTS[to][1];
  const direct = AIRLINES.filter((a) => {
    if (maxRange(a) < d * 1.02) return false;
    const far = a[3].includes(from) ? to : a[3].includes(to) ? from : null;
    if (!far) return false;
    if (sameCountry || d < 3e3) return true;
    if (d > 7e3) {
      return SMALL_NETWORK.has(a[0]) ? FLAG_CARRIER_LONGHAUL.has(far) : TOP_HUBS.has(far);
    }
    return GATEWAYS.has(far);
  });
  if (direct.length && r.bool(d > 9e3 ? 0.6 : 0.9)) return { airline: r.pick(direct), stops: [] };
  const connections = (strict2) => {
    const out = [];
    for (const a of AIRLINES) {
      for (const hub of a[3]) {
        if (hub === from || hub === to) continue;
        const l1 = distanceKm(from, hub), l2 = distanceKm(hub, to);
        if (l1 < 600 || l2 < 600) continue;
        if (l1 > maxRange(a) || l2 > maxRange(a)) continue;
        const legOk = (end, km) => km < 6500 || GATEWAYS.has(end) || AIRPORTS[end][1] === AIRPORTS[hub][1];
        if (strict2 && (!legOk(from, l1) || !legOk(to, l2))) continue;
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
  const local = AIRLINES.filter((a) => (a[2] === AIRPORTS[from][1] || a[2] === AIRPORTS[to][1]) && maxRange(a) >= d);
  return { airline: r.pick(local.length ? local : AIRLINES.filter((a) => maxRange(a) >= d)), stops: [] };
}
var TOP_HUBS = /* @__PURE__ */ new Set(["JFK", "EWR", "LAX", "SFO", "ORD", "ATL", "YYZ", "LHR", "CDG", "FRA", "AMS", "IST", "DXB", "DOH", "AUH", "SIN", "HKG", "NRT", "HND", "ICN", "PEK", "PVG", "SYD"]);
var SMALL_NETWORK = /* @__PURE__ */ new Set(["PK", "MS", "KQ", "AM", "LA", "TG", "AI", "6E", "AZ", "IB", "ET", "NZ", "B6", "VS"]);
var FLAG_CARRIER_LONGHAUL = /* @__PURE__ */ new Set(["LHR", "JFK", "YYZ", "CDG", "FRA", "PEK", "IST", "DXB", "MAD", "LAX", "SFO", "NRT", "HND", "SYD"]);
var GATEWAYS = /* @__PURE__ */ new Set(["JFK", "EWR", "LAX", "SFO", "ORD", "ATL", "MIA", "YYZ", "LHR", "CDG", "FRA", "AMS", "MAD", "IST", "DXB", "DOH", "AUH", "SIN", "HKG", "NRT", "HND", "ICN", "PEK", "PVG", "SYD", "GRU", "MEX", "JNB", "ADD", "DEL", "BOM", "BKK"]);
var LOCATOR = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
function itinerary(r, opts = {}) {
  const loc = getLocale(opts.locale || "en-US");
  const homes = HOME_AIRPORTS[loc.code] || ["JFK"];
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
  const cabin = opts.cabin || r.weighted([["Economy", 70], ["Premium Economy", 12], ["Business", 15], ["First", FIRST_CLASS.has(airline[0]) ? 3 : 0]]);
  const base = opts.date ? /* @__PURE__ */ new Date(opts.date + "T00:00:00Z") : new Date(Date.now() + r.int(10, 80) * 864e5);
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
      const hour = km > 7e3 ? r.pick([9, 10, 13, 17, 19, 20, 21, 22, 23]) : r.int(6, 21);
      depUtc = zonedToUtc(base.getUTCFullYear(), base.getUTCMonth(), base.getUTCDate(), hour, r.pick([0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55]), AIRPORTS[a][4]);
    } else {
      const lay = r.int(14, 42) * 5;
      layovers.push({ airport: a, city: AIRPORTS[a][0], minutes: lay, duration: fmtDuration(lay) });
      depUtc = t + lay * 6e4;
    }
    const arrUtc = depUtc + mins * 6e4;
    const dep = localStamp(depUtc, AIRPORTS[a][4]);
    const arr = localStamp(arrUtc, AIRPORTS[b][4]);
    const dayDiff = Math.round((Date.parse(arr.date) - Date.parse(dep.date)) / 864e5);
    const ac = aircraftFor(r, airline, km);
    const wide = !NARROW.includes(ac) && !/A321/.test(ac);
    const cabinRows = { First: [1, 2], Business: [wide ? 5 : 1, wide ? 12 : 4], "Premium Economy": [wide ? 20 : 6, wide ? 25 : 8], Economy: [wide ? 30 : 10, wide ? 58 : 32] }[cabin];
    const seatLetters = cabin === "First" ? "ADGK" : wide ? cabin === "Business" ? "ADGK" : "ABCDEFGHJK" : cabin === "Business" ? "ACDF" : "ABCDEF";
    segments.push({
      flightNumber: airline[0] + " " + (km > 4e3 ? r.int(1, 299) : r.int(300, 2999)),
      airline: airline[1],
      airlineCode: airline[0],
      aircraft: ac,
      from: { code: a, city: AIRPORTS[a][0], airport: AIRPORTS[a][5], terminal: r.pick(["1", "2", "3", "4", "5", "A", "B", "C"]) },
      to: { code: b, city: AIRPORTS[b][0], airport: AIRPORTS[b][5], terminal: r.pick(["1", "2", "3", "A", "B", "E"]) },
      departure: { ...dep, timeZone: AIRPORTS[a][4] },
      arrival: { ...arr, timeZone: AIRPORTS[b][4], dayOffset: dayDiff },
      durationMinutes: mins,
      duration: fmtDuration(mins),
      distanceKm: km,
      seat: r.int(cabinRows[0], cabinRows[1]) + seatLetters[r.int(0, seatLetters.length - 1)],
      gate: r.pick(["A", "B", "C", "D", "E", "F"]) + r.int(1, 48)
    });
    t = arrUtc;
  }
  const totalKm = segments.reduce((s, x) => s + x.distanceKm, 0);
  const totalMinutes = Math.round((t - Date.parse(segments[0].departure.iso)) / 6e4);
  const mult = { Economy: 1, "Premium Economy": 1.7, Business: 4.2, First: 7 }[cabin];
  const fareUsd = (90 + 0.085 * totalKm) * mult * r.float(0.8, 1.35);
  const pax = person(r.fork("pax"), { locale: loc.code });
  const lat = pax.latinName.split(" ");
  const [famPart, givPart] = pax.fullName !== pax.latinName ? loc.nameOrder === "eastern" ? [lat[0], lat.slice(1).join(" ")] : [lat.slice(1).join(" "), lat[0]] : [pax.familyName, pax.givenName];
  const clean = (x) => asciiFold(x).toUpperCase().replace(/[^A-Z ]/g, "").replace(/\s+/g, " ").trim();
  const boardingName = `${clean(famPart)}/${clean(givPart)} ${pax.sex === "f" ? "MS" : "MR"}`;
  return {
    recordLocator: Array.from({ length: 6 }, () => LOCATOR[r.int(0, LOCATOR.length - 1)]).join(""),
    ticketNumber: (TICKET_PREFIX[airline[0]] || r.digits(3)) + "-" + r.digits(10),
    passenger: { name: pax.fullName, latinName: pax.latinName, boardingName },
    cabin,
    baggage: cabin === "Economy" ? "1 \xD7 23 kg" : cabin === "Premium Economy" ? "2 \xD7 23 kg" : "2 \xD7 32 kg",
    from: segments[0].from,
    to: segments[segments.length - 1].to,
    stops: plan.stops.length,
    stopsLabel: plan.stops.length ? `1 stop \xB7 ${plan.stops[0]}` : "Nonstop",
    segments,
    layovers,
    totalMinutes,
    totalDuration: fmtDuration(totalMinutes),
    distanceKm: totalKm,
    fare: money(fareUsd, loc, { applyPriceLevel: false }),
    status: r.weighted([["On time", 70], ["Boarding", 8], [`Delayed ${r.int(2, 9) * 5} min`, 15], ["Gate changed", 7]])
  };
}
function flightRows(list) {
  return list.map((it) => {
    const s0 = it.segments[0], sN = it.segments[it.segments.length - 1];
    return {
      route: `${it.from.code} \u2192 ${it.to.code}`,
      fromCity: it.from.city,
      toCity: it.to.city,
      airline: s0.airline,
      flightNumber: it.segments.map((s) => s.flightNumber).join(" / "),
      departDate: s0.departure.date,
      departTime: s0.departure.time,
      arriveTime: sN.arrival.time + ((d) => d > 0 ? ` +${d}` : "")(Math.round((Date.parse(sN.arrival.date) - Date.parse(s0.departure.date)) / 864e5)),
      duration: it.totalDuration,
      stops: it.stopsLabel,
      cabin: it.cabin,
      seat: s0.seat,
      gate: s0.gate,
      fare: it.fare.formatted,
      passenger: it.passenger.boardingName,
      recordLocator: it.recordLocator,
      aircraft: s0.aircraft,
      status: it.status
    };
  });
}

// src/gen/labs.js
var A = (key, name, unit, lo, hi, opts = {}) => ({ key, name, unit, lo, hi, ...opts });
var PANELS = {
  cbc: {
    name: "Complete Blood Count (CBC)",
    specimen: "Whole blood (EDTA)",
    analytes: [
      A("wbc", "White blood cells", "\xD710\xB3/\xB5L", 4.5, 11, { si: ["\xD710\u2079/L", 1], dp: 1, crit: [2, 30] }),
      A("rbc", "Red blood cells", "\xD710\u2076/\xB5L", 4.1, 5.9, { sex: { f: [4.1, 5.1], m: [4.5, 5.9] }, si: ["\xD710\xB9\xB2/L", 1], dp: 2 }),
      A("hgb", "Hemoglobin", "g/dL", 12, 17.5, { sex: { f: [12, 15.5], m: [13.5, 17.5] }, si: ["g/L", 10], dp: 1, siDp: 0, crit: [7, 20] }),
      A("hct", "Hematocrit", "%", 36, 53, { sex: { f: [36, 46], m: [41, 53] }, si: ["L/L", 0.01], dp: 1, siDp: 2 }),
      A("mcv", "MCV", "fL", 80, 100, { dp: 0 }),
      A("mch", "MCH", "pg", 27, 33, { dp: 1 }),
      A("mchc", "MCHC", "g/dL", 32, 36, { si: ["g/L", 10], dp: 1, siDp: 0 }),
      A("rdw", "RDW", "%", 11.5, 14.5, { dp: 1 }),
      A("plt", "Platelets", "\xD710\xB3/\xB5L", 150, 400, { si: ["\xD710\u2079/L", 1], dp: 0, crit: [20, 1e3] })
    ]
  },
  bmp: {
    name: "Basic Metabolic Panel (BMP)",
    specimen: "Serum",
    analytes: [
      A("glu", "Glucose (fasting)", "mg/dL", 70, 99, { si: ["mmol/L", 0.0555], dp: 0, siDp: 1, crit: [50, 400] }),
      A("bun", "Urea nitrogen (BUN)", "mg/dL", 7, 20, { si: ["mmol/L urea", 0.357], dp: 0, siDp: 1 }),
      A("cr", "Creatinine", "mg/dL", 0.6, 1.35, { sex: { f: [0.59, 1.04], m: [0.74, 1.35] }, si: ["\xB5mol/L", 88.4], dp: 2, siDp: 0 }),
      A("na", "Sodium", "mmol/L", 135, 145, { dp: 0, crit: [120, 160] }),
      A("k", "Potassium", "mmol/L", 3.5, 5.1, { dp: 1, crit: [2.8, 6.2] }),
      A("cl", "Chloride", "mmol/L", 98, 107, { dp: 0 }),
      A("co2", "Bicarbonate (CO\u2082)", "mmol/L", 22, 29, { dp: 0 }),
      A("ca", "Calcium", "mg/dL", 8.6, 10.3, { si: ["mmol/L", 0.2495], dp: 1, siDp: 2, crit: [6.5, 13] })
    ]
  },
  lipid: {
    name: "Lipid Panel",
    specimen: "Serum (fasting)",
    analytes: [
      A("tc", "Total cholesterol", "mg/dL", 125, 199, { si: ["mmol/L", 0.02586], dp: 0, siDp: 1, refText: "< 200" }),
      A("ldl", "LDL cholesterol", "mg/dL", 50, 99, { si: ["mmol/L", 0.02586], dp: 0, siDp: 1, refText: "< 100" }),
      A("hdl", "HDL cholesterol", "mg/dL", 40, 90, { sex: { f: [50, 95], m: [40, 80] }, si: ["mmol/L", 0.02586], dp: 0, siDp: 1, refText: { f: "> 50", m: "> 40" }, lowOnly: true }),
      A("tg", "Triglycerides", "mg/dL", 50, 149, { si: ["mmol/L", 0.01129], dp: 0, siDp: 1, refText: "< 150" })
    ]
  },
  thyroid: {
    name: "Thyroid Function",
    specimen: "Serum",
    analytes: [
      A("tsh", "TSH", "mIU/L", 0.4, 4, { dp: 2 }),
      A("ft4", "Free T4", "ng/dL", 0.8, 1.8, { si: ["pmol/L", 12.87], dp: 2, siDp: 1 })
    ]
  },
  a1c: {
    name: "Hemoglobin A1c",
    specimen: "Whole blood (EDTA)",
    analytes: [A("a1c", "HbA1c", "%", 4, 5.6, { si: ["mmol/mol", "ifcc"], dp: 1, siDp: 0, refText: "< 5.7" })]
  },
  liver: {
    name: "Liver Function",
    specimen: "Serum",
    analytes: [
      A("alt", "ALT", "U/L", 7, 56, { dp: 0 }),
      A("ast", "AST", "U/L", 10, 40, { dp: 0 }),
      A("alp", "Alkaline phosphatase", "U/L", 44, 147, { dp: 0 }),
      A("tbil", "Total bilirubin", "mg/dL", 0.1, 1.2, { si: ["\xB5mol/L", 17.1], dp: 1, siDp: 0 }),
      A("alb", "Albumin", "g/dL", 3.5, 5, { si: ["g/L", 10], dp: 1, siDp: 0 })
    ]
  }
};
var PROFILES = {
  healthy: {},
  "iron-deficiency": { hgb: -3.2, hct: -3, mcv: -3.5, mch: -3.2, rdw: 3.5, rbc: -1.5, plt: 1.2 },
  prediabetes: { glu: 3.4, a1c: 3, tg: 2.4, hdl: -1.6 },
  "type-2-diabetes": { glu: 7, a1c: 6.5, tg: 3.4, hdl: -2.2, ldl: 2.6, tc: 2.4 },
  "high-cholesterol": { tc: 3.4, ldl: 3.8, tg: 2.2, hdl: -1 },
  "kidney-disease": { cr: 6, bun: 5, k: 2.6, co2: -2.4, hgb: -2.2, ca: -2 },
  hypothyroid: { tsh: 6, ft4: -2.8, tc: 2, ldl: 2 },
  "fatty-liver": { alt: 3.2, ast: 2.2, tg: 2.6, glu: 1.6 }
};
var ifcc = (pct) => (pct - 2.15) * 10.929;
function round(v, dp) {
  const f = 10 ** dp;
  return Math.round(v * f) / f;
}
function labReport(r, opts = {}) {
  const loc = getLocale(opts.locale || "en-US");
  const profileName = opts.profile || r.weighted([["healthy", 55], ["prediabetes", 10], ["iron-deficiency", 8], ["high-cholesterol", 10], ["hypothyroid", 5], ["kidney-disease", 4], ["fatty-liver", 5], ["type-2-diabetes", 3]]);
  const profile = PROFILES[profileName];
  if (!profile) throw new Error(`Unknown profile "${profileName}". Try one of: ${Object.keys(PROFILES).join(", ")}`);
  const panelKeys = opts.panels || ["cbc", "bmp", "lipid"];
  const si = (opts.units || loc.units) === "si";
  const patient = person(r.fork("patient"), { locale: loc.code, age: opts.age });
  const sex = patient.sex;
  const panels = panelKeys.map((pk) => {
    const p = PANELS[pk];
    if (!p) throw new Error(`Unknown panel "${pk}". Try: ${Object.keys(PANELS).join(", ")}`);
    return {
      key: pk,
      name: p.name,
      specimen: p.specimen,
      results: p.analytes.map((a) => {
        const [lo, hi] = a.sex ? a.sex[sex] : [a.lo, a.hi];
        const mid = (lo + hi) / 2, half = (hi - lo) / 2;
        const z = (profile[a.key] || 0) + r.normal(0, 0.55);
        let v = Math.max(lo * 0.2, mid + z * half / 2);
        let flag = "";
        if (a.lowOnly) {
          if (v < lo) flag = "L";
        } else if (a.refText && !a.sex) {
          if (v > hi) flag = "H";
        } else if (v < lo) flag = "L";
        else if (v > hi) flag = "H";
        if (a.crit && (v < a.crit[0] || v > a.crit[1])) flag = flag + flag;
        let unit = a.unit, value = v, dp = a.dp, rlo = lo, rhi = hi;
        if (si && a.si) {
          unit = a.si[0];
          const conv = a.si[1] === "ifcc" ? ifcc : (x) => x * a.si[1];
          value = conv(v);
          rlo = conv(lo);
          rhi = conv(hi);
          dp = a.siDp !== void 0 ? a.siDp : a.dp;
        }
        const refText = a.refText ? (typeof a.refText === "object" ? a.refText[sex] : a.refText).replace(/[\d.]+/, (n2) => String(round(si && a.si ? a.si[1] === "ifcc" ? ifcc(+n2) : +n2 * a.si[1] : +n2, dp))) : `${rlo.toFixed(dp)}\u2013${rhi.toFixed(dp)}`;
        return { key: a.key, test: a.name, value: round(value, dp), display: value.toFixed(dp), unit, reference: refText, flag };
      })
    };
  });
  const collected = new Date(Date.now() - r.int(1, 20) * 864e5);
  collected.setUTCHours(r.int(7, 11), r.pick([0, 12, 25, 40, 55]), 0, 0);
  const reported = new Date(collected.getTime() + r.int(3, 30) * 36e5);
  return {
    disclaimer: "SYNTHETIC DATA \u2014 generated for design and testing. Not a real patient, not for clinical use.",
    accession: "A" + r.digits(2) + "-" + r.digits(7),
    mrn: "MRN " + r.digits(8),
    patient: { name: patient.fullName, latinName: patient.latinName, sex: sex === "f" ? "F" : "M", age: patient.age, dob: patient.birthDate },
    orderingPhysician: (() => {
      const d = person(r.fork("dr"), { locale: loc.code });
      return loc.countryCode === "JP" ? d.fullName + " \u533B\u5E2B" : loc.countryCode === "KR" ? d.fullName + " \uC758\uC0AC" : "Dr. " + d.latinName;
    })(),
    collectedAt: collected.toISOString(),
    reportedAt: reported.toISOString(),
    unitSystem: si ? "SI" : "conventional",
    profile: profileName,
    panels
  };
}
function labRows(report) {
  return report.panels.flatMap((p) => p.results.map((x) => ({
    patient: report.patient.name,
    panel: p.name,
    test: x.test,
    value: x.display,
    unit: x.unit,
    reference: x.reference,
    flag: x.flag
  })));
}

// src/index.js
var NOTICE = "SYNTHETIC SAMPLE DATA \u2014 every person, phone number, address, restaurant, booking and lab result here is randomly generated and fictional. It is designed to look realistic for mockups and testing; it does not describe real people, places, flights or patients.";
var DOMAINS = {
  people: {
    label: "People & contacts",
    one: (r, o) => person(r, o),
    rows: (list) => peopleRows(list),
    options: ["locale", "sex", "safeEmails"]
  },
  menu: {
    label: "Restaurant menus",
    one: (r, o) => menu(r, o),
    rows: (list) => list.flatMap(menuRows),
    options: ["locale", "cuisine", "itemsPerSection"]
  },
  flights: {
    label: "Flight itineraries",
    one: (r, o) => itinerary(r, o),
    rows: (list) => flightRows(list),
    options: ["locale", "from", "to", "date", "cabin"]
  },
  labs: {
    label: "Medical lab panels",
    one: (r, o) => labReport(r, o),
    rows: (list) => list.flatMap(labRows),
    options: ["locale", "panels", "profile", "units", "age"]
  }
};
function generate(domain, opts = {}) {
  const d = DOMAINS[domain];
  if (!d) throw new Error(`Unknown domain "${domain}". Try one of: ${Object.keys(DOMAINS).join(", ")}`);
  const locale = opts.locale || "en-US";
  getLocale(locale);
  const count = Math.max(1, Math.min(Number(opts.count) || 1, 500));
  const seed = opts.seed ?? Math.random().toString(36).slice(2, 10);
  const root = createRng(`${seed}|${domain}|${locale}`);
  const items = Array.from({ length: count }, (_, i) => d.one(root.fork(String(i)), { ...opts, locale }));
  return { notice: NOTICE, synthetic: true, domain, locale, seed: String(seed), count, items };
}
function rows(result) {
  return DOMAINS[result.domain].rows(result.items);
}
function toCSV(rowList) {
  if (!rowList.length) return "";
  const cols = Object.keys(rowList[0]);
  const esc = (v) => {
    const s = v == null ? "" : String(v);
    return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  };
  return "\uFEFF" + [cols.join(","), ...rowList.map((r) => cols.map((c) => esc(r[c])).join(","))].join("\n");
}
function meta() {
  return {
    domains: Object.fromEntries(Object.entries(DOMAINS).map(([k, v]) => [k, { label: v.label, options: v.options }])),
    locales: LOCALE_CODES.map((c) => ({ code: c, country: LOCALES[c].country, currency: LOCALES[c].currency, units: LOCALES[c].units })),
    cuisines: CUISINE_CODES.map((c) => ({ code: c, label: CUISINES[c].label })),
    airports: Object.keys(AIRPORTS),
    labPanels: Object.keys(PANELS),
    labProfiles: Object.keys(PROFILES)
  };
}
export {
  DOMAINS,
  LOCALE_CODES,
  NOTICE,
  createRng,
  generate,
  getLocale,
  meta,
  rows,
  toCSV
};
