// Dishes as [name, description, tags, priceMultiplier, nativeName?]
// tags: v = vegetarian, vg = vegan, gf = gluten-free, s = spicy
// priceMultiplier is relative to the section's base price, so a Peking duck
// costs more than fried rice on the same menu.
//
// `main` is the typical main-course price at US price levels; it is scaled by
// each locale's price level and exchange rate (see money.js).

export const CUISINES = {
  italian: {
    label: 'Italian', main: 24,
    names: ['Trattoria Da Lucia', 'Osteria Sette', 'La Lanterna', 'Il Forno di Marco', 'Bottega Rossa', 'Cucina Nonna Pia'],
    sections: [
      ['Antipasti', 0.6, [
        ['Burrata', 'Heirloom tomatoes, basil oil, sea salt', 'v gf', 1],
        ['Arancini', 'Saffron risotto, mozzarella heart, marinara', 'v', 0.8],
        ['Carpaccio di manzo', 'Shaved beef, rocket, Parmigiano, lemon', 'gf', 1.1],
        ['Fritto misto', 'Calamari, prawns, courgette, lemon aioli', '', 1.1]]],
      ['Primi & Secondi', 1, [
        ['Cacio e pepe', 'Tonnarelli, Pecorino Romano, black pepper', 'v', 0.85],
        ['Rigatoni all’amatriciana', 'Guanciale, San Marzano tomato, pecorino', '', 0.9],
        ['Tagliatelle al ragù', 'Slow-cooked beef & pork ragù, Parmigiano', '', 1],
        ['Risotto ai funghi', 'Porcini, thyme, aged Parmigiano', 'v gf', 1],
        ['Pizza Margherita', 'San Marzano, fior di latte, basil', 'v', 0.75],
        ['Saltimbocca alla romana', 'Veal, prosciutto, sage, white wine', 'gf', 1.3],
        ['Branzino al forno', 'Whole sea bass, lemon, capers, olives', 'gf', 1.45]]],
      ['Dolci', 0.45, [
        ['Tiramisù', 'Savoiardi, espresso, mascarpone, cocoa', 'v', 1],
        ['Panna cotta', 'Vanilla bean, berry compote', 'v gf', 0.9],
        ['Cannoli siciliani', 'Ricotta, pistachio, candied orange', 'v', 1]]],
      ['Bevande', 0.22, [
        ['Espresso', '', 'vg gf', 0.6], ['Aperol spritz', '', 'vg gf', 2.2], ['Limonata', 'House-made', 'vg gf', 1]]]
    ]
  },
  japanese: {
    label: 'Japanese', main: 18,
    names: ['Izakaya Tora', 'Sakura-tei', 'Kanda Shokudō', 'Hanabi', 'Ramen Kaze', 'Yakitori Hoshi'],
    sections: [
      ['前菜 Small plates', 0.45, [
        ['Edamame', 'Steamed soybeans, sea salt', 'vg gf', 0.6, '枝豆'],
        ['Karaage', 'Soy-ginger fried chicken, Kewpie mayo, lemon', '', 1.1, '唐揚げ'],
        ['Agedashi tofu', 'Crisp tofu, dashi, grated daikon, bonito', '', 1, '揚げ出し豆腐'],
        ['Gyoza', 'Pork & cabbage dumplings, chilli oil', '', 1, '餃子']]],
      ['Mains', 1, [
        ['Tonkotsu ramen', 'Pork-bone broth, chashu, ajitama egg, nori', '', 1, '豚骨ラーメン'],
        ['Oyakodon', 'Chicken & egg over rice, mitsuba', '', 0.8, '親子丼'],
        ['Tendon', 'Prawn & vegetable tempura over rice, tare', '', 0.95, '天丼'],
        ['Katsu curry', 'Panko pork cutlet, Japanese curry, rice', '', 0.95, 'カツカレー'],
        ['Salmon shioyaki set', 'Salt-grilled salmon, rice, miso soup, pickles', 'gf', 1.05, '鮭の塩焼き定食'],
        ['Sushi moriawase', "Chef's 8-piece nigiri selection", 'gf', 1.6, '寿司盛り合わせ']]],
      ['甘味 Sweets', 0.4, [
        ['Matcha ice cream', 'Uji matcha', 'v gf', 0.9, '抹茶アイス'],
        ['Dorayaki', 'Red-bean pancake sandwich', 'v', 1, 'どら焼き']]],
      ['Drinks', 0.3, [
        ['Draft beer', '', 'vg', 1.1, '生ビール'], ['Highball', 'Japanese whisky & soda', 'vg gf', 1.1, 'ハイボール'], ['Green tea', 'Refills welcome', 'vg gf', 0.4, '緑茶']]]
    ]
  },
  pakistani: {
    label: 'Pakistani', main: 18,
    names: ['Lahori Karahi House', 'Anarkali Tikka Corner', 'Dera Daastan', 'Nihari Ghar', 'Peshawari Chapli Point', 'Gawalmandi Kitchen'],
    sections: [
      ['Starters', 0.45, [
        ['Samosa chaat', 'Crushed samosa, chickpeas, tamarind, yoghurt', 'v', 0.9],
        ['Chicken seekh kebab', 'Charcoal-grilled, mint chutney, onion rings', 'gf s', 1.2],
        ['Fish pakora', 'Lahori-style, ajwain batter, chaat masala', 's', 1.3],
        ['Aloo tikki', 'Spiced potato patties, imli chutney', 'v gf', 0.7]]],
      ['Mains', 1, [
        ['Chicken karahi', 'Tomato, green chilli, ginger, finished in the wok (half)', 'gf s', 1],
        ['Mutton nihari', 'Slow-cooked overnight, bone marrow, ginger julienne', 's', 1.2],
        ['Sindhi biryani', 'Spiced rice, potato, aloo bukhara', 's', 0.85],
        ['Haleem', 'Wheat, lentils & shredded beef, fried onion, lemon', '', 0.8],
        ['Chapli kebab', 'Peshawari minced beef, pomegranate seeds, tomato', 's', 0.75],
        ['Palak paneer', 'Spinach, cottage cheese, garlic tarka', 'v gf', 0.75],
        ['Daal chawal', 'Yellow daal, jeera rice, salad', 'vg gf', 0.55]]],
      ['Tandoor & sides', 0.25, [
        ['Garlic naan', '', 'v', 0.8], ['Roghni naan', 'Sesame, milk-brushed', 'v', 0.8], ['Raita', '', 'v gf', 0.6]]],
      ['Desserts', 0.4, [
        ['Gulab jamun', 'Warm, rose syrup', 'v', 0.8],
        ['Kheer', 'Rice pudding, cardamom, pistachio', 'v gf', 0.9],
        ['Gajar ka halwa', 'Carrot, khoya, ghee', 'v gf', 1]]],
      ['Drinks', 0.2, [
        ['Doodh patti chai', '', 'v gf', 0.6], ['Lassi', 'Sweet or salted', 'v gf', 1], ['Mint margarita', 'Mint & lemon, no alcohol', 'vg gf', 1.1]]]
    ]
  },
  mexican: {
    label: 'Mexican', main: 16,
    names: ['Taquería El Güero', 'La Cocina de Doña Mari', 'Fonda Xochimilco', 'El Fogón', 'Cantina La Paloma', 'Antojitos Lupita'],
    sections: [
      ['Para empezar', 0.6, [
        ['Guacamole con totopos', 'Hass avocado, serrano, lime, fresh chips', 'vg gf', 1],
        ['Elote', 'Grilled corn, crema, cotija, tajín', 'v gf', 0.6],
        ['Queso fundido', 'Melted Oaxaca cheese, chorizo, tortillas', 'gf', 1.1],
        ['Ceviche de pescado', 'Lime-cured fish, tomato, cilantro, tostadas', 'gf', 1.2]]],
      ['Platos fuertes', 1, [
        ['Tacos al pastor', 'Spit-roasted pork, pineapple, onion, cilantro (3)', 'gf', 0.75],
        ['Enchiladas verdes', 'Chicken, salsa verde, crema, queso fresco', 'gf', 0.95],
        ['Mole poblano', 'Chicken in 20-ingredient mole, sesame, rice', 'gf', 1.15],
        ['Cochinita pibil', 'Achiote pork, pickled red onion, habanero', 'gf s', 1],
        ['Pozole rojo', 'Hominy, pork, guajillo, radish, oregano', 'gf', 0.95],
        ['Chiles en nogada', 'Poblano, picadillo, walnut sauce, pomegranate', 'gf', 1.35]]],
      ['Postres', 0.45, [
        ['Churros con chocolate', 'Cinnamon sugar, Mexican hot chocolate', 'v', 1],
        ['Flan napolitano', 'Cajeta caramel', 'v gf', 0.85],
        ['Pastel de tres leches', '', 'v', 1]]],
      ['Bebidas', 0.22, [
        ['Agua de horchata', '', 'v gf', 0.9], ['Agua de jamaica', '', 'vg gf', 0.9], ['Michelada', 'Beer, lime, chile, Clamato', 'gf s', 1.6], ['Café de olla', 'Piloncillo, cinnamon', 'vg gf', 0.8]]]
    ]
  },
  french: {
    label: 'French', main: 28,
    names: ['Le Petit Zinc', 'Bistrot Marguerite', 'Chez Lulu', 'Le Comptoir du Marché', 'Brasserie Lafayette', 'Café des Tilleuls'],
    sections: [
      ['Entrées', 0.5, [
        ['Soupe à l’oignon gratinée', 'Beef broth, Comté crouton', '', 1],
        ['Escargots de Bourgogne', 'Six snails, garlic-parsley butter', 'gf', 1.2],
        ['Œuf mayonnaise', 'Champion of the bistro classics', 'v gf', 0.6],
        ['Pâté de campagne', 'Cornichons, toasted pain de campagne', '', 0.9]]],
      ['Plats', 1, [
        ['Steak frites', 'Bavette, sauce au poivre, hand-cut fries', 'gf', 1.15],
        ['Confit de canard', 'Duck leg, pommes sarladaises, frisée', 'gf', 1.1],
        ['Moules marinières', 'White wine, shallots, parsley, frites', '', 0.9],
        ['Bœuf bourguignon', 'Braised in red Burgundy, lardons, mushrooms', 'gf', 1.1],
        ['Croque-monsieur', 'Ham, béchamel, Comté, green salad', '', 0.6],
        ['Quiche lorraine', 'Lardons, crème fraîche, green salad', '', 0.65]]],
      ['Desserts', 0.4, [
        ['Crème brûlée', 'Tahitian vanilla', 'v gf', 1], ['Tarte Tatin', 'Crème fraîche', 'v', 1.05], ['Mousse au chocolat', 'Valrhona', 'v gf', 0.95]]],
      ['Boissons', 0.18, [
        ['Café crème', '', 'v gf', 0.9], ['Verre de vin rouge', 'Côtes du Rhône', 'vg gf', 2], ['Kir', 'Aligoté & cassis', 'vg gf', 1.8]]]
    ]
  },
  korean: {
    label: 'Korean', main: 20,
    names: ['Hanok Kitchen', 'Seoul Sikdang', 'Mapo Galbi', 'Halmeoni’s Table', 'Gangnam Pocha', 'Bapsang'],
    sections: [
      ['Small plates', 0.55, [
        ['Kimchi-jeon', 'Crisp kimchi pancake, soy-vinegar dip', 'v s', 1, '김치전'],
        ['Tteokbokki', 'Chewy rice cakes, gochujang, fish cake', 's', 0.9, '떡볶이'],
        ['Japchae', 'Sweet-potato glass noodles, vegetables, sesame', 'v gf', 1.05, '잡채']]],
      ['Mains', 1, [
        ['Dolsot bibimbap', 'Rice, seasoned vegetables, egg, gochujang, stone pot', 'v', 0.85, '돌솥비빔밥'],
        ['Kimchi-jjigae', 'Aged kimchi, pork, tofu stew, rice', 's', 0.75, '김치찌개'],
        ['Bulgogi', 'Soy-marinated beef, onion, rice, banchan', '', 1.1, '불고기'],
        ['Yangnyeom chicken', 'Double-fried, sweet & spicy glaze (half)', 's', 1, '양념치킨'],
        ['Samgyeopsal', 'Grilled pork belly, ssam, ssamjang (2 ppl min.)', 'gf', 1.3, '삼겹살'],
        ['Sundubu-jjigae', 'Silken tofu stew, clams, egg', 's gf', 0.75, '순두부찌개']]],
      ['Dessert', 0.45, [
        ['Patbingsu', 'Shaved milk ice, red bean, injeolmi', 'v', 1.4, '팥빙수'], ['Hotteok', 'Brown-sugar filled pancake', 'v', 0.6, '호떡']]],
      ['Drinks', 0.25, [
        ['Soju', 'Bottle', 'vg', 1.6, '소주'], ['Makgeolli', 'Rice wine, bowl', 'vg', 1.5, '막걸리'], ['Sikhye', 'Sweet rice punch', 'vg gf', 0.7, '식혜']]]
    ]
  },
  lebanese: {
    label: 'Lebanese', main: 20,
    names: ['Beit Teta', 'Al Mina', 'Bab Sharqi', 'Cedars Mezze House', 'Sitti Nour', 'Leila’s Kitchen'],
    sections: [
      ['Cold mezze', 0.45, [
        ['Hummus', 'Tahini, lemon, olive oil', 'vg gf', 0.9], ['Baba ghanoush', 'Smoked aubergine, pomegranate', 'vg gf', 0.95],
        ['Fattoush', 'Sumac, radish, toasted pita', 'vg', 1], ['Tabbouleh', 'Parsley, bulgur, tomato, lemon', 'vg', 1]]],
      ['Hot mezze', 0.55, [
        ['Falafel', 'Tahini sauce, pickles', 'vg', 0.9], ['Kibbeh', 'Bulgur & beef croquettes, pine nuts', '', 1.05], ['Halloumi', 'Grilled, za’atar, honey', 'v gf', 1]]],
      ['Grills', 1, [
        ['Shish taouk', 'Garlic-marinated chicken, toum, fries', 'gf', 0.9], ['Lamb kofta', 'Parsley, onion, seven spice', 'gf', 1],
        ['Mixed grill', 'Taouk, kofta, lamb skewers, for sharing', 'gf', 1.6], ['Mujadara', 'Lentils, rice, crispy onions', 'vg gf', 0.6]]],
      ['Sweets', 0.4, [
        ['Knafeh', 'Warm cheese, semolina, orange-blossom syrup', 'v', 1.1], ['Baklava', 'Pistachio, filo', 'v', 0.8], ['Mouhalabieh', 'Milk pudding, rose water', 'v gf', 0.8]]],
      ['Drinks', 0.2, [['Mint lemonade', '', 'vg gf', 1], ['Ayran', '', 'v gf', 0.7], ['Arabic coffee', 'Cardamom', 'vg gf', 0.7]]]
    ]
  },
  indian: {
    label: 'Indian', main: 19,
    names: ['Saffron & Spice', 'Dilli Darbar', 'Udupi Sagar', 'Mumbai Tiffin Co.', 'The Chai Room', 'Malabar Coast'],
    sections: [
      ['Starters', 0.45, [
        ['Paneer tikka', 'Tandoor-charred, mint chutney', 'v gf', 1.1], ['Onion bhaji', 'Gram-flour fritters', 'vg gf', 0.8],
        ['Chicken 65', 'Chennai-style, curry leaf, chilli', 's', 1.1], ['Pani puri', 'Tamarind water, potato, chickpeas', 'vg', 0.7]]],
      ['Mains', 1, [
        ['Butter chicken', 'Murgh makhani, tomato, butter, fenugreek', 'gf', 1], ['Lamb rogan josh', 'Kashmiri chilli, fennel', 'gf s', 1.1],
        ['Hyderabadi dum biryani', 'Goat, saffron rice, mirchi ka salan', 's', 1.15], ['Kerala fish curry', 'Coconut, kokum, curry leaf', 'gf s', 1.05],
        ['Masala dosa', 'Potato masala, sambar, coconut chutney', 'vg gf', 0.65], ['Chana masala', 'Chickpeas, amchur', 'vg gf', 0.7], ['Dal makhani', 'Black lentils, slow-cooked', 'v gf', 0.75]]],
      ['Breads & rice', 0.22, [['Butter naan', '', 'v', 0.8], ['Garlic naan', '', 'v', 0.9], ['Jeera rice', '', 'vg gf', 0.9]]],
      ['Desserts', 0.38, [['Gulab jamun', '', 'v', 0.8], ['Rasmalai', 'Saffron milk', 'v gf', 1], ['Mango kulfi', '', 'v gf', 0.9]]],
      ['Drinks', 0.2, [['Masala chai', '', 'v gf', 0.6], ['Mango lassi', '', 'v gf', 1.1], ['Nimbu pani', 'Fresh lime soda', 'vg gf', 0.8]]]
    ]
  },
  chinese: {
    label: 'Chinese', main: 18,
    names: ['Shu Garden', 'Golden Lotus', 'Lao Chengdu Kitchen', 'Jade Garden', 'Little Dumpling House', 'Old Hutong Kitchen'],
    sections: [
      ['Cold dishes & dumplings', 0.5, [
        ['Mouthwatering chicken', 'Chilli oil, Sichuan pepper, peanuts', 's gf', 1.1, '口水鸡'],
        ['Smashed cucumber', 'Garlic, black vinegar', 'vg', 0.7, '拍黄瓜'],
        ['Xiaolongbao', 'Pork soup dumplings (8)', '', 1.2, '小笼包'],
        ['Scallion pancake', '', 'v', 0.8, '葱油饼']]],
      ['Mains', 1, [
        ['Mapo tofu', 'Silken tofu, minced beef, doubanjiang', 's', 0.8, '麻婆豆腐'],
        ['Kung pao chicken', 'Peanuts, dried chillies', 's', 0.9, '宫保鸡丁'],
        ['Water-boiled fish', 'Sea bass, chilli oil, Sichuan pepper', 's', 1.4, '水煮鱼'],
        ['Peking duck (half)', 'Pancakes, scallion, cucumber, hoisin', '', 2.2, '北京烤鸭'],
        ['Yuxiang eggplant', 'Garlic, chilli, black vinegar', 'vg s', 0.8, '鱼香茄子'],
        ['Lanzhou beef noodles', 'Hand-pulled, clear broth', '', 0.75, '兰州牛肉面'],
        ['Yangzhou fried rice', '', '', 0.7, '扬州炒饭']]],
      ['Dessert', 0.4, [['Mango pudding', '', 'v gf', 0.9, '芒果布丁'], ['Black sesame tangyuan', '', 'vg', 0.9, '芝麻汤圆']]],
      ['Drinks', 0.18, [['Jasmine tea', 'Pot', 'vg gf', 1, '茉莉花茶'], ['Sour plum drink', '', 'vg gf', 0.9, '酸梅汤'], ['Tsingtao', '', 'vg', 1.6, '青岛啤酒']]]
    ]
  },
  'american-diner': {
    label: 'American diner', main: 16,
    names: ['Rosie’s Diner', 'The Blue Plate', 'Sunny Side Grill', 'Route 9 Diner', 'Lou’s Luncheonette', 'Starlite Diner'],
    sections: [
      ['Starters', 0.65, [
        ['Buffalo wings', 'Blue cheese, celery', 'gf s', 1.1], ['Loaded potato skins', 'Cheddar, bacon, sour cream', 'gf', 0.95],
        ['Mozzarella sticks', 'Marinara', 'v', 0.85], ['Chili cheese fries', '', '', 0.9]]],
      ['Plates', 1, [
        ['Classic cheeseburger', 'Two smashed patties, American cheese, pickles, fries', '', 1],
        ['Buttermilk pancakes', 'Short stack, maple syrup, whipped butter', 'v', 0.7],
        ['Chicken & waffles', 'Hot honey, pickles', '', 1.1], ['Reuben', 'Corned beef, sauerkraut, Swiss, rye', '', 1.05],
        ['Club sandwich', 'Turkey, bacon, lettuce, tomato', '', 0.95], ['Mac & cheese', 'Baked, three cheeses', 'v', 0.8], ['Cobb salad', '', 'gf', 0.95]]],
      ['Pie & shakes', 0.5, [['Apple pie à la mode', '', 'v', 1], ['Milkshake', 'Vanilla, chocolate or strawberry', 'v gf', 1.1], ['New York cheesecake', '', 'v', 1.05]]],
      ['Drinks', 0.2, [['Bottomless coffee', '', 'vg gf', 1], ['Root beer float', '', 'v gf', 1.6], ['Fresh lemonade', '', 'vg gf', 1.1]]]
    ]
  },
  nigerian: {
    label: 'Nigerian', main: 18,
    names: ['Mama Put Kitchen', 'Iya Kemi Buka', 'Jollof & Co.', 'Ofada Hut', 'The Suya Spot', 'Nkwobi House'],
    sections: [
      ['Small chops', 0.45, [
        ['Suya', 'Yaji-spiced grilled beef, onion, tomato', 'gf s', 1.1], ['Puff-puff', 'Sweet fried dough (6)', 'v', 0.6],
        ['Moi moi', 'Steamed bean pudding, egg, fish', 'gf', 0.8], ['Asun', 'Peppered smoked goat', 'gf s', 1.3]]],
      ['Mains', 1, [
        ['Party jollof & chicken', 'Smoky jollof rice, fried plantain, coleslaw', 's gf', 1],
        ['Egusi & pounded yam', 'Melon-seed soup, spinach, assorted meat', 'gf', 1.1],
        ['Ofe onugbu & fufu', 'Bitterleaf soup, cocoyam, stockfish', 'gf', 1.1],
        ['Goat meat pepper soup', 'Uziza, scent leaf, utazi', 'gf s', 1],
        ['Amala, ewedu & gbegiri', 'With beef stew', 'gf', 0.9],
        ['Ofada rice & ayamase', 'Green pepper “designer” stew, assorted', 's gf', 1.05]]],
      ['Sides', 0.25, [['Dodo', 'Fried ripe plantain', 'vg gf', 0.9], ['Extra meat', 'Beef, goat or ponmo', 'gf', 1.1]]],
      ['Drinks', 0.18, [['Zobo', 'Hibiscus, ginger, pineapple', 'vg gf', 0.8], ['Chapman', '', 'vg gf', 1.3], ['Kunu', 'Millet drink', 'vg gf', 0.7], ['Palm wine', 'Fresh, by the bottle', 'vg gf', 1.4]]]
    ]
  },
  turkish: {
    label: 'Turkish', main: 18,
    names: ['Sofra Ocakbaşı', 'Usta Kebap Salonu', 'Köfteci Kemal', 'Lokanta Moda', 'Adana Ateş', 'Pide Salonu Ege'],
    sections: [
      ['Başlangıçlar', 0.45, [
        ['Mercimek çorbası', 'Red lentil soup, lemon, chilli butter', 'v', 0.7], ['Sigara böreği', 'Feta & parsley filo rolls', 'v', 0.9],
        ['Ezme', 'Spicy tomato & pepper dip', 'vg gf s', 0.8], ['Midye dolma', 'Spiced rice-stuffed mussels (6)', 'gf', 1.1]]],
      ['Ana yemekler', 1, [
        ['İskender kebap', 'Döner, tomato butter, yoghurt, pide', '', 1.15], ['Adana kebap', 'Hand-minced spicy lamb, bulgur, grilled pepper', 'gf s', 1.05],
        ['Lahmacun', 'Thin flatbread, spiced lamb, parsley, lemon', '', 0.4], ['Karışık pide', 'Kaşar, sucuk, minced beef, egg', '', 0.7],
        ['Mantı', 'Tiny dumplings, garlic yoghurt, chilli butter', '', 0.85], ['Hünkâr beğendi', 'Lamb stew on smoked aubergine purée', 'gf', 1.2]]],
      ['Tatlılar', 0.4, [['Künefe', 'Hot shredded pastry, cheese, syrup, pistachio', 'v', 1.1], ['Fıstıklı baklava', 'Gaziantep pistachio', 'v', 1], ['Sütlaç', 'Baked rice pudding', 'v gf', 0.75]]],
      ['İçecekler', 0.15, [['Çay', '', 'vg gf', 0.5], ['Ayran', '', 'v gf', 0.8], ['Türk kahvesi', '', 'vg gf', 1], ['Rakı', 'Single, with water & ice', 'vg', 3]]]
    ]
  }
};

export const CUISINE_CODES = Object.keys(CUISINES);
