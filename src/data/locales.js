// Locale packs. Each one encodes the conventions that make data look *right*
// to someone from that place: name order and structure, which surnames go with
// which regions, how addresses are written, phone formats, email providers,
// currency, local price level and lab-report units.
//
// Names are written as "Latin" or ["native script", "Latin"].
// Where a country has strong regional naming patterns (India, Pakistan,
// Nigeria) names and cities are grouped by region so you don't get a
// Tamil first name, a Bengali surname and a Delhi address on one person.

const pad = (n, w) => String(n).padStart(w, '0');
const POSTAL_LETTERS = 'ABDEFGHJLNPQRSTUWXYZ';
const EASTERN_DIGITS = '٠١٢٣٤٥٦٧٨٩';
const toEastern = (s) => String(s).replace(/\d/g, (d) => EASTERN_DIGITS[d]);

export const LOCALES = {
  'en-US': {
    country: 'United States', countryCode: 'US', currency: 'USD', fx: 1, priceLevel: 1.0, units: 'conventional',
    nameOrder: 'western', surnameStyle: 'single',
    regions: [{
      given: {
        f: ['Olivia', 'Emma', 'Ava', 'Sophia', 'Mia', 'Isabella', 'Harper', 'Amelia', 'Maya', 'Chloe', 'Grace', 'Zoe', 'Aaliyah', 'Priya', 'Camila'],
        m: ['Liam', 'Noah', 'Oliver', 'James', 'Elijah', 'Lucas', 'Mason', 'Ethan', 'Benjamin', 'Daniel', 'Mateo', 'Jackson', 'Isaiah', 'Ryan', 'Andre']
      },
      family: ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez', 'Nguyen', 'Kim', 'Patel', 'Wilson', 'Anderson', 'Thomas', 'Taylor', 'Moore', 'Jackson', 'Lee', 'Washington', 'Cohen'],
      cities: [
        { city: 'Austin', region: 'TX', postal: ['78701', '78702', '78704', '78745', '78751'], area: '512' },
        { city: 'Brooklyn', region: 'NY', postal: ['11201', '11211', '11215', '11217', '11238'], area: '718' },
        { city: 'Chicago', region: 'IL', postal: ['60607', '60614', '60622', '60640', '60647'], area: '312' },
        { city: 'Seattle', region: 'WA', postal: ['98101', '98103', '98107', '98115', '98122'], area: '206' },
        { city: 'Atlanta', region: 'GA', postal: ['30303', '30306', '30308', '30312', '30318'], area: '404' },
        { city: 'San Francisco', region: 'CA', postal: ['94103', '94110', '94114', '94117', '94122'], area: '415' },
        { city: 'Denver', region: 'CO', postal: ['80202', '80205', '80206', '80210', '80218'], area: '303' },
        { city: 'Philadelphia', region: 'PA', postal: ['19103', '19106', '19123', '19130', '19147'], area: '215' }
      ]
    }],
    address(r, c) {
      const street = r.pick(['Maple', 'Oak', 'Cedar', 'Elm', 'Washington', 'Lincoln', 'Park', 'Lake', 'Highland', 'Sunset', 'Pine', 'Willow', 'Franklin', 'Jefferson']) + ' ' + r.pick(['St', 'Ave', 'Blvd', 'Dr', 'Ln', 'Rd', 'Ct']);
      const line1 = r.int(100, 9899) + ' ' + street;
      const line2 = r.bool(0.35) ? 'Apt ' + r.int(1, 24) + r.pick(['A', 'B', 'C', 'D', 'F']) : '';
      const postalCode = r.pick(c.postal);
      return { line1, line2, locality: c.city, region: c.region, postalCode, formatted: `${line1}${line2 ? ', ' + line2 : ''}, ${c.city}, ${c.region} ${postalCode}` };
    },
    // 555-0100…0199 is reserved for fiction — realistic but never a real person.
    phone: (r, c) => `(${c.area}) 555-01${pad(r.int(0, 99), 2)}`,
    emailDomains: ['gmail.com', 'outlook.com', 'icloud.com', 'yahoo.com'],
    cuisines: ['american-diner', 'italian', 'mexican', 'japanese']
  },

  'en-GB': {
    country: 'United Kingdom', countryCode: 'GB', currency: 'GBP', fx: 0.79, priceLevel: 0.95, units: 'si',
    nameOrder: 'western', surnameStyle: 'single',
    regions: [{
      given: {
        f: ['Olivia', 'Amelia', 'Isla', 'Ava', 'Ivy', 'Freya', 'Lily', 'Florence', 'Evie', 'Poppy', 'Aisha', 'Grace', 'Sophie', 'Harriet'],
        m: ['Muhammad', 'Noah', 'Oliver', 'George', 'Arthur', 'Leo', 'Harry', 'Oscar', 'Archie', 'Henry', 'Theo', 'Freddie', 'Alfie', 'Callum']
      },
      family: ['Smith', 'Jones', 'Taylor', 'Brown', 'Williams', 'Wilson', 'Johnson', 'Davies', 'Patel', 'Robinson', 'Wright', 'Thompson', 'Evans', 'Walker', 'Khan', 'Hughes', 'MacDonald', 'Okafor'],
      cities: [
        // Ofcom reserves 020 7946 0xxx, 0161 496 0xxx etc. for drama — safe to show.
        { city: 'London', outward: ['SE15', 'N1', 'E8', 'SW11', 'NW5', 'E17', 'W12'], land: '020 7946 0' },
        { city: 'Manchester', outward: ['M1', 'M4', 'M14', 'M20', 'M21'], land: '0161 496 0' },
        { city: 'Bristol', outward: ['BS1', 'BS3', 'BS6', 'BS8'], land: '0117 496 0' },
        { city: 'Leeds', outward: ['LS1', 'LS6', 'LS7', 'LS8'], land: '0113 496 0' },
        { city: 'Edinburgh', outward: ['EH1', 'EH3', 'EH6', 'EH9'], land: '0131 496 0' }
      ]
    }],
    address(r, c) {
      const line1 = r.int(1, 220) + ' ' + r.pick(['High Street', 'Station Road', 'Church Lane', 'Victoria Road', 'Mill Lane', 'Park Road', 'Elm Grove', 'Albert Street', "Queen's Road", 'The Crescent', 'Manor Way', 'Kingsley Avenue']);
      const line2 = r.bool(0.3) ? 'Flat ' + r.int(1, 12) : '';
      const postalCode = r.pick(c.outward) + ' ' + r.int(1, 9) + POSTAL_LETTERS[r.int(0, 19)] + POSTAL_LETTERS[r.int(0, 19)];
      return { line1, line2, locality: c.city, region: '', postalCode, formatted: `${line2 ? line2 + ', ' : ''}${line1}, ${c.city} ${postalCode}` };
    },
    phone: (r, c) => r.bool(0.7) ? '07700 900' + pad(r.int(0, 999), 3) : c.land + pad(r.int(0, 999), 3),
    emailDomains: ['gmail.com', 'outlook.com', 'btinternet.com', 'hotmail.co.uk', 'icloud.com'],
    cuisines: ['indian', 'italian', 'french', 'lebanese']
  },

  'fr-FR': {
    country: 'France', countryCode: 'FR', currency: 'EUR', fx: 0.92, priceLevel: 0.95, units: 'si',
    nameOrder: 'western', surnameStyle: 'single',
    regions: [{
      given: {
        f: ['Louise', 'Jade', 'Ambre', 'Emma', 'Alice', 'Rose', 'Chloé', 'Léa', 'Manon', 'Inès', 'Camille', 'Margaux', 'Anaïs'],
        m: ['Gabriel', 'Léo', 'Raphaël', 'Louis', 'Arthur', 'Jules', 'Adam', 'Maël', 'Lucas', 'Hugo', 'Nathan', 'Théo', 'Mathis']
      },
      family: ['Martin', 'Bernard', 'Thomas', 'Petit', 'Robert', 'Richard', 'Durand', 'Dubois', 'Moreau', 'Laurent', 'Simon', 'Michel', 'Lefebvre', 'Leroy', 'Girard', 'Fournier', 'Benali', 'Nguyen'],
      cities: [
        { city: 'Paris', postal: Array.from({ length: 20 }, (_, i) => '750' + pad(i + 1, 2)) },
        { city: 'Lyon', postal: Array.from({ length: 9 }, (_, i) => '6900' + (i + 1)) },
        { city: 'Marseille', postal: ['13001', '13002', '13005', '13006', '13007', '13008'] },
        { city: 'Bordeaux', postal: ['33000', '33100', '33200', '33300', '33800'] },
        { city: 'Lille', postal: ['59000', '59800'] },
        { city: 'Nantes', postal: ['44000', '44100', '44200', '44300'] },
        { city: 'Toulouse', postal: ['31000', '31200', '31300', '31400', '31500'] }
      ]
    }],
    address(r, c) {
      const n = r.int(1, 148) + (r.bool(0.08) ? ' bis' : '');
      const line1 = n + ' ' + r.pick(['rue de la République', 'rue Victor Hugo', 'avenue Jean Jaurès', 'boulevard Voltaire', 'rue des Lilas', 'rue Pasteur', 'allée des Tilleuls', 'rue de la Paix', 'place de la Mairie', 'rue Émile Zola', 'quai des Chartrons']);
      const fl = r.int(1, 6);
      const line2 = r.bool(0.3) ? (fl === 1 ? '1er' : fl + 'e') + ' étage' : '';
      const postalCode = r.pick(c.postal);
      return { line1, line2, locality: c.city, region: '', postalCode, formatted: `${line1}${line2 ? ', ' + line2 : ''}, ${postalCode} ${c.city}` };
    },
    phone: (r) => '0' + r.pick(['6', '7']) + ' ' + Array.from({ length: 4 }, () => r.digits(2)).join(' '),
    emailDomains: ['gmail.com', 'orange.fr', 'free.fr', 'laposte.net', 'outlook.fr'],
    cuisines: ['french', 'italian', 'lebanese', 'japanese']
  },

  'de-DE': {
    country: 'Germany', countryCode: 'DE', currency: 'EUR', fx: 0.92, priceLevel: 0.85, units: 'si',
    nameOrder: 'western', surnameStyle: 'single',
    regions: [{
      given: {
        f: ['Emilia', 'Emma', 'Hannah', 'Mia', 'Sofia', 'Lina', 'Mila', 'Ella', 'Lea', 'Clara', 'Marie', 'Lena', 'Leonie'],
        m: ['Noah', 'Matteo', 'Leon', 'Paul', 'Elias', 'Finn', 'Luca', 'Felix', 'Ben', 'Henry', 'Jonas', 'Lukas', 'Emil']
      },
      family: ['Müller', 'Schmidt', 'Schneider', 'Fischer', 'Weber', 'Meyer', 'Wagner', 'Becker', 'Schulz', 'Hoffmann', 'Koch', 'Richter', 'Wolf', 'Schäfer', 'Bauer', 'Klein', 'Yılmaz', 'Nowak'],
      cities: [
        { city: 'Berlin', postal: ['10115', '10119', '10245', '10405', '10437', '10961', '12043'] },
        { city: 'Hamburg', postal: ['20095', '20249', '20357', '22765', '22767'] },
        { city: 'München', postal: ['80331', '80469', '80797', '81369', '81667'] },
        { city: 'Köln', postal: ['50667', '50672', '50674', '50733', '51063'] },
        { city: 'Frankfurt am Main', postal: ['60311', '60316', '60318', '60487', '60594'] },
        { city: 'Leipzig', postal: ['04103', '04107', '04229', '04275', '04315'] }
      ]
    }],
    address(r, c) {
      const line1 = r.pick(['Hauptstraße', 'Bahnhofstraße', 'Schillerstraße', 'Goethestraße', 'Gartenstraße', 'Lindenstraße', 'Bergstraße', 'Kirchweg', 'Am Markt', 'Friedrichstraße', 'Mozartstraße', 'Rosenweg']) + ' ' + r.int(1, 140) + (r.bool(0.1) ? r.pick(['a', 'b']) : '');
      const postalCode = r.pick(c.postal);
      return { line1, line2: '', locality: c.city, region: '', postalCode, formatted: `${line1}, ${postalCode} ${c.city}` };
    },
    phone: (r) => '0' + r.pick(['151', '152', '160', '170', '171', '176', '157']) + ' ' + r.digits(8),
    emailDomains: ['gmail.com', 'gmx.de', 'web.de', 't-online.de', 'posteo.de'],
    cuisines: ['turkish', 'italian', 'korean', 'french']
  },

  'es-ES': {
    country: 'Spain', countryCode: 'ES', currency: 'EUR', fx: 0.92, priceLevel: 0.75, units: 'si',
    nameOrder: 'western', surnameStyle: 'double-es',
    regions: [{
      given: {
        f: ['Lucía', 'Sofía', 'Martina', 'María', 'Julia', 'Paula', 'Valeria', 'Carmen', 'Daniela', 'Alba', 'Irene', 'Elena'],
        m: ['Hugo', 'Martín', 'Lucas', 'Mateo', 'Leo', 'Daniel', 'Alejandro', 'Pablo', 'Manuel', 'Álvaro', 'Javier', 'Diego']
      },
      family: ['García', 'Rodríguez', 'González', 'Fernández', 'López', 'Martínez', 'Sánchez', 'Pérez', 'Gómez', 'Martín', 'Jiménez', 'Ruiz', 'Hernández', 'Díaz', 'Moreno', 'Muñoz'],
      cities: [
        { city: 'Madrid', postal: ['28004', '28005', '28010', '28012', '28013', '28015', '28045'] },
        { city: 'Barcelona', postal: ['08001', '08010', '08012', '08015', '08025', '08037'] },
        { city: 'Valencia', postal: ['46001', '46004', '46005', '46010', '46021'] },
        { city: 'Sevilla', postal: ['41001', '41003', '41010', '41011'] },
        { city: 'Bilbao', postal: ['48001', '48005', '48007', '48009'] },
        { city: 'Málaga', postal: ['29001', '29002', '29012', '29016'] }
      ]
    }],
    address(r, c) {
      const line1 = r.pick(['Calle Mayor', 'Calle de Alcalá', 'Avenida de la Constitución', 'Calle Real', 'Calle del Sol', 'Calle Nueva', 'Calle San Juan', 'Calle de la Paz', 'Avenida del Puerto', 'Calle Cervantes']) + ' ' + r.int(1, 120);
      const line2 = r.bool(0.7) ? r.int(1, 8) + '.º ' + r.pick(['A', 'B', 'C', 'D', 'izda.', 'dcha.']) : '';
      const postalCode = r.pick(c.postal);
      return { line1, line2, locality: c.city, region: '', postalCode, formatted: `${line1}${line2 ? ', ' + line2 : ''}, ${postalCode} ${c.city}` };
    },
    phone: (r) => '6' + r.digits(2) + ' ' + r.digits(3) + ' ' + r.digits(3),
    emailDomains: ['gmail.com', 'hotmail.es', 'outlook.es', 'yahoo.es'],
    cuisines: ['italian', 'japanese', 'french', 'mexican']
  },

  'es-MX': {
    country: 'México', countryCode: 'MX', currency: 'MXN', fx: 18, priceLevel: 0.45, units: 'conventional',
    nameOrder: 'western', surnameStyle: 'double-es',
    regions: [{
      given: {
        f: ['Sofía', 'Valentina', 'Regina', 'María José', 'Camila', 'Ximena', 'Renata', 'Fernanda', 'Daniela', 'Guadalupe', 'Itzel', 'Andrea'],
        m: ['Santiago', 'Mateo', 'Sebastián', 'Leonardo', 'Emiliano', 'Diego', 'José Luis', 'Miguel Ángel', 'Juan Carlos', 'Alejandro', 'Luis', 'Jorge']
      },
      family: ['Hernández', 'García', 'Martínez', 'López', 'González', 'Pérez', 'Rodríguez', 'Sánchez', 'Ramírez', 'Cruz', 'Flores', 'Gómez', 'Morales', 'Vázquez', 'Reyes', 'Jiménez'],
      cities: [
        { city: 'Ciudad de México', region: 'CDMX', lada: '55', colonias: [['Roma Norte', '06700'], ['Condesa', '06140'], ['Coyoacán', '04000'], ['Polanco', '11560'], ['Narvarte', '03020'], ['Del Valle', '03100']] },
        { city: 'Guadalajara', region: 'Jal.', lada: '33', colonias: [['Providencia', '44630'], ['Americana', '44160'], ['Chapalita', '45040']] },
        { city: 'Monterrey', region: 'N.L.', lada: '81', colonias: [['Centro', '64000'], ['Obispado', '64060'], ['Mitras Centro', '64460']] },
        { city: 'Puebla', region: 'Pue.', lada: '222', colonias: [['Centro', '72000'], ['La Paz', '72160']] }
      ]
    }],
    address(r, c) {
      const [col, cp] = r.pick(c.colonias);
      const line1 = r.pick(['Calle Durango', 'Av. Insurgentes Sur', 'Calle Morelos', 'Av. Juárez', 'Calle Hidalgo', 'Av. Revolución', 'Calle 5 de Mayo', 'Calle Zaragoza', 'Calle Guerrero', 'Av. Universidad']) + ' ' + r.int(10, 1890) + (r.bool(0.4) ? ', Int. ' + r.int(1, 12) : '');
      return { line1, line2: 'Col. ' + col, locality: c.city, region: c.region, postalCode: cp, formatted: `${line1}, Col. ${col}, ${cp} ${c.city}, ${c.region}` };
    },
    phone: (r, c) => '+52 ' + c.lada + ' ' + (c.lada.length === 2 ? r.digits(4) + ' ' + r.digits(4) : r.digits(3) + ' ' + r.digits(4)),
    emailDomains: ['gmail.com', 'hotmail.com', 'outlook.com', 'yahoo.com.mx'],
    cuisines: ['mexican', 'japanese', 'italian', 'american-diner']
  },

  'pt-BR': {
    country: 'Brasil', countryCode: 'BR', currency: 'BRL', fx: 5.5, priceLevel: 0.45, units: 'conventional',
    nameOrder: 'western', surnameStyle: 'double-pt',
    regions: [{
      given: {
        f: ['Helena', 'Alice', 'Laura', 'Maria Alice', 'Valentina', 'Heloísa', 'Maria Clara', 'Manuela', 'Júlia', 'Beatriz', 'Ana Clara', 'Gabriela'],
        m: ['Miguel', 'Arthur', 'Gael', 'Heitor', 'Theo', 'Davi', 'Gabriel', 'Bernardo', 'Samuel', 'João Pedro', 'Pedro Henrique', 'Lucas']
      },
      family: ['Silva', 'Santos', 'Oliveira', 'Souza', 'Rodrigues', 'Ferreira', 'Alves', 'Pereira', 'Lima', 'Gomes', 'Costa', 'Ribeiro', 'Martins', 'Carvalho', 'Almeida', 'Lopes'],
      cities: [
        { city: 'São Paulo', region: 'SP', ddd: '11', bairros: [['Pinheiros', '05422'], ['Vila Madalena', '05433'], ['Moema', '04077'], ['Bela Vista', '01310']] },
        { city: 'Rio de Janeiro', region: 'RJ', ddd: '21', bairros: [['Copacabana', '22070'], ['Botafogo', '22250'], ['Tijuca', '20511'], ['Laranjeiras', '22240']] },
        { city: 'Belo Horizonte', region: 'MG', ddd: '31', bairros: [['Savassi', '30140'], ['Lourdes', '30170']] },
        { city: 'Curitiba', region: 'PR', ddd: '41', bairros: [['Batel', '80420'], ['Água Verde', '80240']] },
        { city: 'Recife', region: 'PE', ddd: '81', bairros: [['Boa Viagem', '51020'], ['Casa Forte', '52061']] }
      ]
    }],
    address(r, c) {
      const [bairro, cep5] = r.pick(c.bairros);
      const line1 = r.pick(['Rua das Flores', 'Rua São José', 'Rua Sete de Setembro', 'Rua XV de Novembro', 'Avenida Brasil', 'Rua Tiradentes', 'Rua Dom Pedro II', 'Rua Santos Dumont', 'Rua Harmonia', 'Alameda Santos']) + ', ' + r.int(10, 2400);
      const line2 = r.bool(0.5) ? 'apto ' + r.int(1, 25) + r.pick(['1', '2', '3', '4']) : '';
      const postalCode = cep5 + '-' + r.digits(3);
      return { line1, line2, locality: c.city, region: c.region, postalCode, formatted: `${line1}${line2 ? ', ' + line2 : ''} – ${bairro}, ${c.city} – ${c.region}, ${postalCode}` };
    },
    phone: (r, c) => `(${c.ddd}) 9${r.digits(4)}-${r.digits(4)}`,
    emailDomains: ['gmail.com', 'hotmail.com', 'outlook.com', 'uol.com.br', 'bol.com.br'],
    cuisines: ['japanese', 'italian', 'american-diner', 'lebanese']
  },

  'ja-JP': {
    country: '日本', countryCode: 'JP', currency: 'JPY', fx: 150, priceLevel: 0.5, units: 'conventional',
    nameOrder: 'eastern', surnameStyle: 'single',
    regions: [{
      given: {
        f: [['陽葵', 'Himari'], ['凛', 'Rin'], ['結菜', 'Yuna'], ['芽依', 'Mei'], ['葵', 'Aoi'], ['紬', 'Tsumugi'], ['さくら', 'Sakura'], ['美咲', 'Misaki'], ['莉子', 'Riko'], ['花', 'Hana'], ['愛', 'Ai'], ['彩花', 'Ayaka']],
        m: [['陽翔', 'Haruto'], ['蓮', 'Ren'], ['湊', 'Minato'], ['大翔', 'Hiroto'], ['悠真', 'Yuma'], ['颯太', 'Sota'], ['樹', 'Itsuki'], ['翔太', 'Shota'], ['健太', 'Kenta'], ['拓海', 'Takumi'], ['大輝', 'Daiki'], ['蒼', 'Aoi']]
      },
      family: [['佐藤', 'Sato'], ['鈴木', 'Suzuki'], ['高橋', 'Takahashi'], ['田中', 'Tanaka'], ['伊藤', 'Ito'], ['渡辺', 'Watanabe'], ['山本', 'Yamamoto'], ['中村', 'Nakamura'], ['小林', 'Kobayashi'], ['加藤', 'Kato'], ['吉田', 'Yoshida'], ['山田', 'Yamada']],
      cities: [
        { city: 'Tokyo', native: '東京都', landline: '03', wards: [['渋谷区', 'Shibuya-ku', '神宮前', 'Jingumae', '150-0001'], ['渋谷区', 'Shibuya-ku', '恵比寿', 'Ebisu', '150-0013'], ['世田谷区', 'Setagaya-ku', '三軒茶屋', 'Sangenjaya', '154-0024'], ['目黒区', 'Meguro-ku', '中目黒', 'Nakameguro', '153-0061'], ['新宿区', 'Shinjuku-ku', '高田馬場', 'Takadanobaba', '169-0075']] },
        { city: 'Osaka', native: '大阪府大阪市', landline: '06', wards: [['北区', 'Kita-ku', '梅田', 'Umeda', '530-0001'], ['中央区', 'Chuo-ku', '心斎橋筋', 'Shinsaibashisuji', '542-0085']] },
        { city: 'Yokohama', native: '神奈川県横浜市', landline: '045', wards: [['西区', 'Nishi-ku', 'みなとみらい', 'Minatomirai', '220-0012']] },
        { city: 'Fukuoka', native: '福岡県福岡市', landline: '092', wards: [['中央区', 'Chuo-ku', '天神', 'Tenjin', '810-0001']] },
        { city: 'Sapporo', native: '北海道札幌市', landline: '011', wards: [['中央区', 'Chuo-ku', '大通西', 'Odori-nishi', '060-0042']] }
      ]
    }],
    address(r, c) {
      const [wardJ, wardL, distJ, distL, zip] = r.pick(c.wards);
      const block = `${r.int(1, 5)}-${r.int(1, 30)}-${r.int(1, 20)}`;
      const [bJ, bL] = r.pick([['メゾン', 'Maison'], ['コーポ', 'Corpo'], ['ハイツ', 'Heights'], ['パークハウス', 'Park House']]);
      const room = r.int(1, 9) + pad(r.int(1, 8), 2);
      const native = `〒${zip} ${c.native}${wardJ}${distJ}${block} ${bJ}${distJ} ${room}`;
      const line1 = `${bL} ${distL} ${room}, ${block} ${distL}`;
      return { line1, line2: '', locality: `${wardL}, ${c.city}`, region: '', postalCode: zip, formatted: `${line1}, ${wardL}, ${c.city} ${zip}`, native };
    },
    phone: (r) => r.pick(['090', '080', '070']) + '-' + r.digits(4) + '-' + r.digits(4),
    emailDomains: ['gmail.com', 'yahoo.co.jp', 'icloud.com', 'docomo.ne.jp'],
    cuisines: ['japanese', 'italian', 'french', 'korean']
  },

  'ko-KR': {
    country: '대한민국', countryCode: 'KR', currency: 'KRW', fx: 1380, priceLevel: 0.65, units: 'conventional',
    nameOrder: 'eastern', surnameStyle: 'single', joinNative: '',
    regions: [{
      given: {
        f: [['서연', 'Seo-yeon'], ['지우', 'Ji-woo'], ['하윤', 'Ha-yoon'], ['민서', 'Min-seo'], ['수아', 'Su-a'], ['지민', 'Ji-min'], ['예은', 'Ye-eun'], ['채원', 'Chae-won'], ['다은', 'Da-eun'], ['유진', 'Yu-jin']],
        m: [['민준', 'Min-jun'], ['서준', 'Seo-jun'], ['도윤', 'Do-yun'], ['예준', 'Ye-jun'], ['시우', 'Si-woo'], ['하준', 'Ha-jun'], ['지호', 'Ji-ho'], ['준서', 'Jun-seo'], ['현우', 'Hyun-woo'], ['태윤', 'Tae-yoon']]
      },
      family: [['김', 'Kim'], ['이', 'Lee'], ['박', 'Park'], ['최', 'Choi'], ['정', 'Jung'], ['강', 'Kang'], ['조', 'Cho'], ['윤', 'Yoon'], ['장', 'Jang'], ['임', 'Lim'], ['한', 'Han']],
      cities: [
        { city: 'Seoul', native: '서울특별시', roads: [['강남구', 'Gangnam-gu', '테헤란로', 'Teheran-ro', '06'], ['마포구', 'Mapo-gu', '와우산로', 'Wausan-ro', '04'], ['종로구', 'Jongno-gu', '율곡로', 'Yulgok-ro', '03'], ['성동구', 'Seongdong-gu', '성수이로', 'Seongsui-ro', '04'], ['용산구', 'Yongsan-gu', '이태원로', 'Itaewon-ro', '04']] },
        { city: 'Busan', native: '부산광역시', roads: [['해운대구', 'Haeundae-gu', '해운대로', 'Haeundae-ro', '48'], ['수영구', 'Suyeong-gu', '광안해변로', 'Gwanganhaebyeon-ro', '48']] }
      ]
    }],
    address(r, c) {
      const [guK, guL, roadK, roadL, pre] = r.pick(c.roads);
      const num = r.int(1, 420);
      const unit = r.int(1, 25) + pad(r.int(1, 9), 2);
      const zip = pre + r.digits(3);
      const native = `${c.native} ${guK} ${roadK} ${num}, ${unit}호 (${zip})`;
      const line1 = `${unit}, ${num} ${roadL}`;
      return { line1, line2: '', locality: `${guL}, ${c.city}`, region: '', postalCode: zip, formatted: `${line1}, ${guL}, ${c.city} ${zip}`, native };
    },
    phone: (r) => '010-' + r.digits(4) + '-' + r.digits(4),
    emailDomains: ['naver.com', 'gmail.com', 'daum.net', 'kakao.com'],
    cuisines: ['korean', 'japanese', 'italian', 'american-diner']
  },

  'zh-CN': {
    country: '中国', countryCode: 'CN', currency: 'CNY', fx: 7.2, priceLevel: 0.45, units: 'si',
    nameOrder: 'eastern', surnameStyle: 'single', joinNative: '',
    regions: [{
      given: {
        f: [['秀英', 'Xiuying'], ['静', 'Jing'], ['丽', 'Li'], ['敏', 'Min'], ['婷', 'Ting'], ['雪', 'Xue'], ['欣怡', 'Xinyi'], ['梓涵', 'Zihan'], ['雨桐', 'Yutong'], ['诗涵', 'Shihan']],
        m: [['伟', 'Wei'], ['强', 'Qiang'], ['磊', 'Lei'], ['军', 'Jun'], ['洋', 'Yang'], ['浩然', 'Haoran'], ['子轩', 'Zixuan'], ['宇轩', 'Yuxuan'], ['俊杰', 'Junjie'], ['明', 'Ming']]
      },
      family: [['王', 'Wang'], ['李', 'Li'], ['张', 'Zhang'], ['刘', 'Liu'], ['陈', 'Chen'], ['杨', 'Yang'], ['黄', 'Huang'], ['赵', 'Zhao'], ['吴', 'Wu'], ['周', 'Zhou'], ['徐', 'Xu'], ['孙', 'Sun']],
      cities: [
        { city: 'Beijing', native: '北京市', roads: [['朝阳区', 'Chaoyang District', '建国路', 'Jianguo Rd', '100022'], ['海淀区', 'Haidian District', '中关村大街', 'Zhongguancun St', '100080']] },
        { city: 'Shanghai', native: '上海市', roads: [['徐汇区', 'Xuhui District', '衡山路', 'Hengshan Rd', '200031'], ['浦东新区', 'Pudong New Area', '世纪大道', 'Century Ave', '200120']] },
        { city: 'Shenzhen', native: '广东省深圳市', roads: [['南山区', 'Nanshan District', '深南大道', 'Shennan Blvd', '518057']] },
        { city: 'Chengdu', native: '四川省成都市', roads: [['锦江区', 'Jinjiang District', '春熙路', 'Chunxi Rd', '610021']] }
      ]
    }],
    address(r, c) {
      const [dK, dL, rK, rL, zip] = r.pick(c.roads);
      const no = r.int(1, 999), unit = r.int(1, 6), room = r.int(2, 32) + pad(r.int(1, 8), 2);
      const native = `${c.native}${dK}${rK}${no}号${unit}单元${room}室`;
      const line1 = `Rm ${room}, Unit ${unit}, No. ${no} ${rL}`;
      return { line1, line2: '', locality: `${dL}, ${c.city}`, region: '', postalCode: zip, formatted: `${line1}, ${dL}, ${c.city} ${zip}`, native };
    },
    phone: (r) => '1' + r.pick(['3', '5', '7', '8', '9']) + r.digits(1) + ' ' + r.digits(4) + ' ' + r.digits(4),
    emailDomains: ['qq.com', '163.com', '126.com', 'foxmail.com'],
    numericEmail: 'qq.com',
    cuisines: ['chinese', 'japanese', 'korean', 'italian']
  },

  'ar-EG': {
    country: 'مصر', countryCode: 'EG', currency: 'EGP', fx: 50, priceLevel: 0.25, units: 'conventional',
    nameOrder: 'western', surnameStyle: 'patronymic-ar', rtl: true,
    regions: [{
      given: {
        f: [['فاطمة', 'Fatma'], ['مريم', 'Mariam'], ['نور', 'Nour'], ['سارة', 'Sara'], ['هبة', 'Heba'], ['ياسمين', 'Yasmin'], ['منى', 'Mona'], ['رنا', 'Rana'], ['دينا', 'Dina'], ['آية', 'Aya'], ['سلمى', 'Salma']],
        m: [['محمد', 'Mohamed'], ['أحمد', 'Ahmed'], ['محمود', 'Mahmoud'], ['مصطفى', 'Mostafa'], ['عمر', 'Omar'], ['يوسف', 'Youssef'], ['خالد', 'Khaled'], ['كريم', 'Karim'], ['طارق', 'Tarek'], ['حسن', 'Hassan'], ['إبراهيم', 'Ibrahim'], ['علي', 'Ali']]
      },
      family: [['حسن', 'Hassan'], ['السيد', 'El-Sayed'], ['عبد الله', 'Abdallah'], ['إبراهيم', 'Ibrahim'], ['سالم', 'Salem'], ['منصور', 'Mansour'], ['الشريف', 'El-Sherif'], ['فاروق', 'Farouk'], ['عثمان', 'Osman'], ['رمضان', 'Ramadan']],
      cities: [
        { city: 'Cairo', native: 'القاهرة', areas: [['الزمالك', 'Zamalek', '11211', [['شارع شجرة الدر', 'Shagaret El Dor St'], ['شارع ٢٦ يوليو', '26th of July St']]], ['المعادي', 'Maadi', '11431', [['شارع ٩', 'Road 9'], ['شارع النصر', 'El Nasr St']]], ['مصر الجديدة', 'Heliopolis', '11341', [['شارع الميرغني', 'El Merghany St'], ['شارع بغداد', 'Baghdad St']]]] },
        { city: 'Giza', native: 'الجيزة', areas: [['الدقي', 'Dokki', '12311', [['شارع التحرير', 'Tahrir St'], ['شارع مصدق', 'Mossadak St']]]] },
        { city: 'Alexandria', native: 'الإسكندرية', areas: [['سموحة', 'Smouha', '21615', [['شارع فوزي معاذ', 'Fawzy Moaz St']]], ['رشدي', 'Roushdy', '21529', [['طريق الحرية', 'El Horreya Rd']]]] }
      ]
    }],
    address(r, c) {
      const [aA, aL, zip, streets] = r.pick(c.areas);
      const [sA, sL] = r.pick(streets);
      const n = r.int(1, 90), apt = r.int(1, 30);
      const native = `${toEastern(n)} ${sA}، شقة ${toEastern(apt)}، ${aA}، ${c.native}`;
      const line1 = `${n} ${sL}, Apt ${apt}`;
      return { line1, line2: '', locality: `${aL}, ${c.city}`, region: '', postalCode: zip, formatted: `${line1}, ${aL}, ${c.city} ${zip}`, native };
    },
    phone: (r) => '+20 1' + r.pick(['0', '1', '2', '5']) + ' ' + r.digits(4) + ' ' + r.digits(4),
    emailDomains: ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com'],
    cuisines: ['lebanese', 'italian', 'american-diner', 'turkish']
  },

  'en-PK': {
    country: 'Pakistan', countryCode: 'PK', currency: 'PKR', fx: 280, priceLevel: 0.22, units: 'conventional',
    nameOrder: 'western', surnameStyle: 'single', muhammadPrefix: 0.2,
    regions: [
      {
        name: 'Punjab / Islamabad',
        given: { f: ['Ayesha', 'Fatima', 'Zainab', 'Maryam', 'Hira', 'Mahnoor', 'Iqra', 'Amna', 'Noor', 'Hania', 'Areeba', 'Mehwish'], m: ['Ahmed', 'Hamza', 'Bilal', 'Usman', 'Hassan', 'Zain', 'Saad', 'Umar', 'Faisal', 'Asad', 'Shahzaib', 'Talha'] },
        family: ['Butt', 'Chaudhry', 'Malik', 'Awan', 'Sheikh', 'Mirza', 'Raja', 'Abbasi', 'Bajwa', 'Cheema', 'Gondal', 'Iqbal'],
        cities: [
          { city: 'Lahore', areas: [['Gulberg III', '54660', 'house'], ['Model Town', '54700', 'house'], ['DHA Phase 5', '54792', 'dha'], ['Johar Town', '54782', 'house']] },
          { city: 'Islamabad', areas: [['F-7/2', '44000', 'sector'], ['G-11/3', '44000', 'sector'], ['E-11/4', '44000', 'sector']] },
          { city: 'Faisalabad', areas: [['Peoples Colony', '38000', 'house'], ['Madina Town', '38000', 'house']] }
        ]
      },
      {
        name: 'Sindh',
        given: { f: ['Sana', 'Sadia', 'Rabia', 'Hina', 'Anum', 'Kiran', 'Saba', 'Fiza', 'Mahira', 'Aiman', 'Sidra'], m: ['Ali', 'Kashif', 'Faraz', 'Danish', 'Adnan', 'Imran', 'Rizwan', 'Owais', 'Junaid', 'Taha', 'Shoaib'] },
        family: ['Siddiqui', 'Qureshi', 'Rizvi', 'Hashmi', 'Memon', 'Soomro', 'Ansari', 'Naqvi', 'Zaidi', 'Baloch', 'Jafri'],
        cities: [
          { city: 'Karachi', areas: [['Clifton Block 5', '75600', 'flat'], ['Gulshan-e-Iqbal Block 13-D', '75300', 'flat'], ['DHA Phase 6', '75500', 'dha'], ['PECHS Block 2', '75400', 'flat']] },
          { city: 'Hyderabad', areas: [['Latifabad Unit 7', '71000', 'house'], ['Qasimabad', '71000', 'house']] }
        ]
      },
      {
        name: 'Khyber Pakhtunkhwa',
        given: { f: ['Mahjabeen', 'Gulalai', 'Palwasha', 'Zarmina', 'Shazia', 'Bushra', 'Laila', 'Nazia'], m: ['Wali', 'Arbab', 'Sher', 'Zubair', 'Ihsan', 'Gul', 'Aimal', 'Junaid', 'Shahid'] },
        family: ['Khan', 'Afridi', 'Yousafzai', 'Khattak', 'Durrani', 'Mohmand', 'Bangash', 'Orakzai', 'Shinwari'],
        cities: [
          { city: 'Peshawar', areas: [['Hayatabad Phase 3', '25100', 'house'], ['University Town', '25000', 'house']] }
        ]
      }
    ],
    address(r, c) {
      const [area, zip, kind] = r.pick(c.areas);
      let line1;
      if (kind === 'sector') line1 = `House ${r.int(1, 80)}, Street ${r.int(1, 60)}`;
      else if (kind === 'flat') line1 = `Flat ${r.pick(['A', 'B', 'C'])}-${r.int(1, 9)}0${r.int(1, 4)}, ${r.pick(['Al-Habib', 'Rufi', 'Saima', 'Noman', 'Falaknaz'])} ${r.pick(['Heights', 'Towers', 'Residency', 'Arcade'])}`;
      else if (kind === 'dha') line1 = `${r.int(1, 300)}-${r.pick(['A', 'B', 'C', 'J', 'K'])}, Street ${r.int(1, 40)}`;
      else line1 = `House ${r.int(1, 250)}-${r.pick(['A', 'B', 'C', 'D', 'E'])}`;
      return { line1, line2: area, locality: c.city, region: '', postalCode: zip, formatted: `${line1}, ${area}, ${c.city} ${zip}` };
    },
    // Jazz 300–309, Zong 310–319, Ufone 330–339, Telenor 340–349
    phone: (r) => '03' + r.pick(['0', '1', '3', '4']) + r.digits(1) + '-' + r.digits(7),
    emailDomains: ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com'],
    cuisines: ['pakistani', 'chinese', 'italian', 'american-diner']
  },

  'en-IN': {
    country: 'India', countryCode: 'IN', currency: 'INR', fx: 85, priceLevel: 0.25, units: 'conventional',
    nameOrder: 'western', surnameStyle: 'single',
    regions: [
      {
        name: 'North',
        given: { f: ['Aadhya', 'Ananya', 'Priya', 'Saanvi', 'Riya', 'Neha', 'Simran', 'Kavita', 'Pallavi', 'Tanvi'], m: ['Aarav', 'Rohan', 'Rahul', 'Vivek', 'Arjun', 'Kabir', 'Aditya', 'Harpreet', 'Nikhil', 'Varun'] },
        family: ['Sharma', 'Gupta', 'Singh', 'Verma', 'Kapoor', 'Malhotra', 'Agarwal', 'Chauhan', 'Saxena', 'Bhatia'],
        cities: [
          { city: 'New Delhi', state: 'Delhi', areas: [['Hauz Khas', '110016'], ['Lajpat Nagar', '110024'], ['Dwarka Sector 10', '110075']] },
          { city: 'Gurugram', state: 'Haryana', areas: [['DLF Phase 3', '122002'], ['Sector 56', '122011']] },
          { city: 'Jaipur', state: 'Rajasthan', areas: [['Malviya Nagar', '302017'], ['C-Scheme', '302001']] }
        ]
      },
      {
        name: 'South',
        given: { f: ['Kavya', 'Lakshmi', 'Sneha', 'Divya', 'Meera', 'Anjali', 'Keerthana', 'Swathi', 'Deepa', 'Nandini'], m: ['Karthik', 'Arjun', 'Vignesh', 'Sai', 'Pranav', 'Suresh', 'Harish', 'Venkat', 'Rajesh', 'Abhishek'] },
        family: ['Iyer', 'Reddy', 'Nair', 'Rao', 'Menon', 'Pillai', 'Krishnan', 'Subramanian', 'Naidu', 'Hegde'],
        cities: [
          { city: 'Bengaluru', state: 'Karnataka', areas: [['Indiranagar', '560038'], ['Koramangala', '560034'], ['HSR Layout', '560102']] },
          { city: 'Chennai', state: 'Tamil Nadu', areas: [['Adyar', '600020'], ['T. Nagar', '600017']] },
          { city: 'Hyderabad', state: 'Telangana', areas: [['Banjara Hills', '500034'], ['Gachibowli', '500032']] },
          { city: 'Kochi', state: 'Kerala', areas: [['Kakkanad', '682030'], ['Panampilly Nagar', '682036']] }
        ]
      },
      {
        name: 'West',
        given: { f: ['Pooja', 'Riya', 'Isha', 'Shruti', 'Mitali', 'Janhavi', 'Khushi', 'Dhara'], m: ['Ishaan', 'Siddharth', 'Omkar', 'Parth', 'Yash', 'Nirav', 'Aniket', 'Tejas'] },
        family: ['Patel', 'Desai', 'Joshi', 'Kulkarni', 'Shah', 'Deshpande', 'Mehta', 'Patil', 'Gokhale', 'Parikh'],
        cities: [
          { city: 'Mumbai', state: 'Maharashtra', areas: [['Bandra West', '400050'], ['Andheri East', '400069'], ['Powai', '400076']] },
          { city: 'Pune', state: 'Maharashtra', areas: [['Kothrud', '411038'], ['Baner', '411045']] },
          { city: 'Ahmedabad', state: 'Gujarat', areas: [['Navrangpura', '380009'], ['Satellite', '380015']] }
        ]
      },
      {
        name: 'East',
        given: { f: ['Ishita', 'Ananya', 'Sreya', 'Moumita', 'Debolina', 'Tanushree', 'Paromita'], m: ['Sourav', 'Arnab', 'Ritwik', 'Subhajit', 'Anirban', 'Debashish', 'Sayan'] },
        family: ['Mukherjee', 'Banerjee', 'Chatterjee', 'Das', 'Bose', 'Ghosh', 'Sen', 'Dutta', 'Chakraborty', 'Roy'],
        cities: [
          { city: 'Kolkata', state: 'West Bengal', areas: [['Salt Lake Sector V', '700091'], ['Ballygunge', '700019'], ['New Town', '700156']] },
          { city: 'Bhubaneswar', state: 'Odisha', areas: [['Saheed Nagar', '751007']] }
        ]
      }
    ],
    address(r, c) {
      const [area, pin] = r.pick(c.areas);
      const n = r.int(1, 24);
      const ord = (k) => k + (k % 10 === 1 && k !== 11 ? 'st' : k % 10 === 2 && k !== 12 ? 'nd' : k % 10 === 3 && k !== 13 ? 'rd' : 'th');
      const line1 = `Flat ${r.int(1, 12)}0${r.int(1, 6)}, ${r.pick(['Sai', 'Lotus', 'Shanti', 'Sunrise', 'Green Park', 'Krishna', 'Silver Oak', 'Ganga'])} ${r.pick(['Residency', 'Apartments', 'Enclave', 'Heights', 'Towers'])}`;
      const line2 = r.pick([`${ord(n)} Cross Road`, `${ord(n)} Main Road`, 'Station Road', 'MG Road', 'Link Road', 'Ring Road']) + ', ' + area;
      return { line1, line2, locality: c.city, region: c.state, postalCode: pin, formatted: `${line1}, ${line2}, ${c.city}, ${c.state} ${pin}` };
    },
    phone: (r) => '+91 ' + r.pick(['9', '8', '7', '6']) + r.digits(4) + ' ' + r.digits(5),
    emailDomains: ['gmail.com', 'yahoo.co.in', 'outlook.com', 'rediffmail.com'],
    cuisines: ['indian', 'chinese', 'italian', 'american-diner']
  },

  'en-NG': {
    country: 'Nigeria', countryCode: 'NG', currency: 'NGN', fx: 1550, priceLevel: 0.3, units: 'conventional',
    nameOrder: 'western', surnameStyle: 'single',
    regions: [
      {
        name: 'Yoruba (South-West)',
        given: { f: ['Funmilayo', 'Temitope', 'Adeola', 'Bukola', 'Titilayo', 'Yetunde', 'Damilola', 'Folake', 'Omolara', 'Morenike'], m: ['Babatunde', 'Olumide', 'Adewale', 'Ayodele', 'Oluwafemi', 'Kayode', 'Segun', 'Oluwaseun', 'Gbenga', 'Tobiloba'] },
        family: ['Adeyemi', 'Ogunleye', 'Adebayo', 'Olawale', 'Ogunbiyi', 'Akinola', 'Balogun', 'Oyelaran', 'Adeleke', 'Fashola'],
        cities: [
          { city: 'Lagos', areas: [['Lekki Phase 1', '106104', ['Admiralty Way', 'Fola Osibo Road', 'Bisola Durosinmi-Etti Drive']], ['Ikeja GRA', '100271', ['Isaac John Street', 'Joel Ogunnaike Street']], ['Yaba', '101245', ['Herbert Macaulay Way', 'Commercial Avenue']], ['Surulere', '101283', ['Bode Thomas Street', 'Adeniran Ogunsanya Street']]] },
          { city: 'Ibadan', areas: [['Bodija', '200284', ['Awolowo Avenue', 'Bodija Road']]] }
        ]
      },
      {
        name: 'Igbo (South-East)',
        given: { f: ['Chiamaka', 'Adaeze', 'Ngozi', 'Chioma', 'Ifeoma', 'Nneka', 'Amarachi', 'Ebere', 'Obiageli', 'Chinwe'], m: ['Chinedu', 'Emeka', 'Obinna', 'Chukwuemeka', 'Ikechukwu', 'Nnamdi', 'Kelechi', 'Uchenna', 'Somto', 'Ebuka'] },
        family: ['Okafor', 'Okonkwo', 'Eze', 'Nwosu', 'Obi', 'Okeke', 'Nwachukwu', 'Chukwu', 'Onuoha', 'Udeh'],
        cities: [
          { city: 'Enugu', areas: [['Independence Layout', '400102', ['Chime Avenue', 'Nza Street']]] },
          { city: 'Owerri', areas: [['New Owerri', '460281', ['Wetheral Road', 'Okigwe Road']]] }
        ]
      },
      {
        name: 'Hausa (North)',
        given: { f: ['Aisha', 'Hauwa', 'Zainab', 'Fatima', 'Hadiza', 'Amina', 'Maryam', 'Halima', 'Khadija'], m: ['Abubakar', 'Ibrahim', 'Musa', 'Usman', 'Sani', 'Aminu', 'Yusuf', 'Bello', 'Shehu', 'Nasir'] },
        family: ['Abubakar', 'Bello', 'Ibrahim', 'Musa', 'Danjuma', 'Lawal', 'Mohammed', 'Sani', 'Yusuf', 'Garba'],
        cities: [
          { city: 'Kano', areas: [['Nassarawa GRA', '700233', ['Race Course Road', 'Bompai Road']]] },
          { city: 'Kaduna', areas: [['Barnawa', '800282', ['Kachia Road', 'Narayi Road']]] }
        ]
      }
    ],
    address(r, c) {
      const [area, zip, streets] = r.pick(c.areas);
      const line1 = (r.bool(0.4) ? 'Plot ' : '') + r.int(1, 120) + ' ' + r.pick(streets);
      return { line1, line2: area, locality: c.city, region: '', postalCode: zip, formatted: `${line1}, ${area}, ${c.city} ${zip}` };
    },
    phone: (r) => '0' + r.pick(['803', '806', '813', '816', '703', '706', '903', '805', '807', '809']) + ' ' + r.digits(3) + ' ' + r.digits(4),
    emailDomains: ['gmail.com', 'yahoo.com', 'outlook.com'],
    cuisines: ['nigerian', 'chinese', 'american-diner', 'lebanese']
  },

  'tr-TR': {
    country: 'Türkiye', countryCode: 'TR', currency: 'TRY', fx: 38, priceLevel: 0.4, units: 'conventional',
    nameOrder: 'western', surnameStyle: 'single',
    regions: [{
      given: {
        f: ['Zeynep', 'Elif', 'Defne', 'Eylül', 'Asel', 'Azra', 'Ecrin', 'Nehir', 'Ayşe', 'Fatma', 'Merve', 'Esra'],
        m: ['Yusuf', 'Alparslan', 'Eymen', 'Ömer', 'Mustafa', 'Ahmet', 'Mehmet', 'Emir', 'Kerem', 'Burak', 'Can', 'Mert']
      },
      family: ['Yılmaz', 'Kaya', 'Demir', 'Şahin', 'Çelik', 'Yıldız', 'Yıldırım', 'Öztürk', 'Aydın', 'Özdemir', 'Arslan', 'Doğan', 'Kılıç', 'Aslan', 'Çetin', 'Kara'],
      cities: [
        { city: 'İstanbul', districts: [['Kadıköy', 'Caferağa', '34710', ['Moda Caddesi', 'Dr. Esat Işık Caddesi']], ['Beşiktaş', 'Sinanpaşa', '34353', ['Ihlamurdere Caddesi', 'Ortabahçe Caddesi']], ['Beyoğlu', 'Cihangir', '34433', ['Akarsu Yokuşu', 'Susam Sokak']]] },
        { city: 'Ankara', districts: [['Çankaya', 'Kızılay', '06420', ['Atatürk Bulvarı', 'Konur Sokak']]] },
        { city: 'İzmir', districts: [['Konak', 'Alsancak', '35220', ['Kıbrıs Şehitleri Caddesi', 'Talatpaşa Bulvarı']]] },
        { city: 'Antalya', districts: [['Muratpaşa', 'Şirinyalı', '07160', ['Lara Caddesi', 'Tekelioğlu Caddesi']]] }
      ]
    }],
    address(r, c) {
      const [ilce, mah, zip, streets] = r.pick(c.districts);
      const line1 = `${mah} Mah. ${r.pick(streets)} No: ${r.int(1, 180)} D: ${r.int(1, 24)}`;
      return { line1, line2: '', locality: `${ilce}/${c.city}`, region: '', postalCode: zip, formatted: `${line1}, ${zip} ${ilce}/${c.city}` };
    },
    phone: (r) => '0' + r.pick(['532', '533', '535', '542', '544', '505', '506', '555']) + ' ' + r.digits(3) + ' ' + r.digits(2) + ' ' + r.digits(2),
    emailDomains: ['gmail.com', 'hotmail.com', 'outlook.com', 'yandex.com'],
    cuisines: ['turkish', 'italian', 'japanese', 'american-diner']
  }
};

export const LOCALE_CODES = Object.keys(LOCALES);

export function getLocale(code) {
  const l = LOCALES[code] || LOCALES[Object.keys(LOCALES).find((k) => k.toLowerCase() === String(code).toLowerCase())];
  if (!l) throw new Error(`Unknown locale "${code}". Try one of: ${LOCALE_CODES.join(', ')}`);
  return Object.assign({ code: LOCALE_CODES.find((k) => LOCALES[k] === l) }, l);
}
