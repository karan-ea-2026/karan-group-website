/* Shared content data. Imported by the build (Node) and by the browser modules. */

export const SITE = {
  name: 'Karan Group',
  url: 'https://karan.ae',
  phone: '+971 4420 7888',
  hq: 'ARV Energy FZ LLC, DMCC 3006, Mazaya Business Avenue BB II, Jumeirah Lake Towers, Dubai',
  facebook: 'https://www.facebook.com/karangroupafrica/',
  youtube: { journey: 'https://www.youtube.com/watch?v=_6aqwVeXa84', batoka: 'https://www.youtube.com/watch?v=vVMKgLq4tlE', sinda: 'https://www.youtube.com/watch?v=fub3GecyHx8' }
};

/* Country phone lines (station-specific numbers to be confirmed by Retail Ops). */
export const PHONE = {
  Zambia: '+260 774 724 209', Mozambique: '+258 874 900 000', DRC: '+243 970 000 736', Rwanda: '+250 786 721 272',
  Malawi: '+265 774 72 42 09', Zimbabwe: '+263 781 998 127', Tanzania: '+255 694 950 381', Gabon: '+241 065 625 130',
  'Ivory Coast': '+225 07 07 14 92 10', UAE: '+971 4420 7888', India: ''
};

/* [country, area, province, isNew] — from the store-locator audit, Dec 2026 */
const z = [['Linda', 'Lusaka'], ['Mumbwa', 'Lusaka'], ['Mungwi', 'Lusaka'], ['Choma', 'Southern'], ['Chongwe', 'Lusaka'], ['Shimabala, Kafue', 'Lusaka'], ['Kitwe', 'Copperbelt'], ['12 Miles', 'Lusaka'], ['70/70', 'Lusaka'], ['Ibex', 'Lusaka'], ['Meanwood', 'Lusaka'], ['Zambezi', 'Lusaka'], ['Mazabuka', 'Southern'], ['Mbereshi', 'Luapula'], ['Mkushi', 'Central'], ['Mpongwe', 'Copperbelt'], ['Ndola', 'Copperbelt'], ['Solwezi', 'North-Western'], ['Mufulira', 'Copperbelt', 1], ['Kasama', 'Northern', 1]];
const m = [['Ponta Gea, Beira', 'Sofala'], ['Parque EN4, Boane', 'Maputo'], ['Changara Truck Park', 'Tete'], ['Chibuto', 'Gaza'], ['Mafambisse, Dondo', 'Sofala'], ['Gorongosa', 'Sofala'], ['Inchope', 'Sofala'], ['Kumbeza', 'Maputo'], ['Macaneta', 'Maputo'], ['Magawanine', 'Maputo'], ['Mahotas', 'Maputo'], ['Matola Gare', 'Maputo'], ['Maxixe', 'Inhambane'], ['Mossurize', 'Manica'], ['Nampula', 'Nampula'], ['Nhamatanda 1', 'Sofala'], ['Nhamatanda 2', 'Sofala']];
const d = [['Kalaka Ngombe, Kolwezi', 'Lualaba'], ['Kolwezi', 'Lualaba'], ['Likasi', 'Haut-Katanga'], ['Av. de la Révolution, Lubumbashi', 'Haut-Katanga'], ['Biayi, Lubumbashi', 'Haut-Katanga'], ['Golf Katumbi, Lubumbashi', 'Haut-Katanga'], ['Golf Maisha, Lubumbashi', 'Haut-Katanga'], ['Mwenge, Lubumbashi', 'Haut-Katanga'], ['N1 Luano, Lubumbashi', 'Haut-Katanga'], ['Route Karavia, Lubumbashi', 'Haut-Katanga']];
const r = [['Kicukiro', 'Kigali'], ['Kimironko', 'Kigali'], ['Masaka', 'Kigali'], ['Rebero', 'Kigali'], ['Rubavu', 'Western'], ['Rusizi', 'Western']];
export const STATIONS = [
  ...z.map(s => ['Zambia', ...s]), ...m.map(s => ['Mozambique', ...s]), ...d.map(s => ['DRC', ...s]), ...r.map(s => ['Rwanda', ...s]),
  ['Malawi', 'Area 55, Lumbadzi', 'Central Region'], ['Malawi', 'Mponela', 'Central Region'], ['Zimbabwe', 'Bulawayo', 'Matabeleland']
];
export const countStations = c => STATIONS.filter(s => s[0] === c).length;

export const COUNTRIES = [
  { n: 'Zambia', slug: 'zambia', flag: 'zambia', img: 'img/station-dusk.webp', role: 'Our largest market: stations, logistics, a refinery and our Africa operations base.', biz: ['Karan Energy retail and bulk', 'Karan Logistics, Fuel on Wheels and Karan X', 'Karan Agro refinery in Lusaka', 'Fueling Africa service region'], lang: 'English', hub: 'Lusaka' },
  { n: 'Mozambique', slug: 'mozambique', flag: 'mozambique', img: 'img/beira.webp', role: 'Retail stations, the Beira refinery and a Fueling Africa loading point.', biz: ['Karan Energy retail', 'Karan Agro refinery in Beira', 'Fueling Africa loading point', 'New school in Dondo (CSR)'], lang: 'Portuguese', hub: 'Maputo' },
  { n: 'DRC', slug: 'drc', flag: 'drc', img: 'img/station-night.webp', role: 'Stations across Haut-Katanga and Lualaba serving the Copperbelt.', biz: ['Karan Energy retail and bulk', 'Fueling Africa service region'], lang: 'French', hub: 'Lubumbashi' },
  { n: 'Rwanda', slug: 'rwanda', flag: 'rwanda', img: 'img/attendant.webp', role: 'Karan Petroleum stations in Kigali and the Western Province.', biz: ['Karan Energy retail', 'Fueling Africa service region'], lang: 'English, French, Kinyarwanda', hub: 'Kigali' },
  { n: 'Tanzania', slug: 'tanzania', flag: 'tanzania', img: 'img/hero-ship.webp', role: 'A coastal gateway for importation and a Fueling Africa loading point.', biz: ['Fueling Africa loading point', 'Fuel importation'], lang: 'English, Swahili', hub: 'Dar es Salaam' },
  { n: 'Malawi', slug: 'malawi', flag: 'malawi', img: 'img/station-day.webp', role: 'Stations in the Central Region and a growing business development team.', biz: ['Karan Energy retail', 'Fueling Africa service region'], lang: 'English', hub: 'Lilongwe' },
  { n: 'Zimbabwe', slug: 'zimbabwe', flag: 'zimbabwe', img: 'img/tanks.webp', role: 'A loading point and service region, with a station in Bulawayo.', biz: ['Karan Energy retail', 'Fueling Africa loading point and service region'], lang: 'English', hub: 'Harare' },
  { n: 'Gabon', slug: 'gabon', flag: 'gabon', img: 'img/tanker-sunset.webp', role: 'Serving West-Central Africa from Libreville.', biz: ['Fuel importation', 'Logistics'], lang: 'French', hub: 'Libreville' },
  { n: 'Ivory Coast', slug: 'ivory-coast', flag: 'ivory-coast', img: 'img/rail.webp', role: 'Our West African base in Abidjan.', biz: ['Fuel importation', 'Business development'], lang: 'French', hub: 'Abidjan' },
  { n: 'UAE', slug: 'uae', flag: 'dubai', img: 'img/team-office.webp', role: 'Strategic head office: trading, strategy and group leadership.', biz: ['Group head office', 'Trading and strategy (ARV Energy FZ LLC)'], lang: 'English, Arabic', hub: 'Dubai' },
  { n: 'India', slug: 'india', flag: 'india', img: 'img/team-office.webp', role: 'Back-office support centre in Ahmedabad: accounts and shared services.', biz: ['Accounts and finance support', 'Shared services'], lang: 'English, Gujarati, Hindi', hub: 'Ahmedabad' }
];

export const OFFICES = [
  ['UAE', 'ARV Energy FZ LLC', 'Strategic head office', 'DMCC 3006, Mazaya Business Avenue BB II, Jumeirah Lake Towers, Dubai'],
  ['Zambia', 'Karan Petroleum Zambia Ltd', 'Retail and bulk fuel', 'Plot 609/Sub 3 off Zambezi Road, Roma, Lusaka'],
  ['Zambia', 'Karan Investments Zambia Limited', 'Group investments', 'Plot 609/Sub 3 off Zambezi Road, Roma, Lusaka'],
  ['Zambia', 'Karan Agro Industries Limited', 'Edible oil refinery', 'Plot 609/Sub 3 off Zambezi Road, Roma, Lusaka'],
  ['Mozambique', 'Karan Investimentos LDA', 'Fuel retail and trading', 'Av. Julius Nyerere No. 4083, Bairro Sommerschield 2, Maputo'],
  ['Mozambique', 'Karan Agro LDA', 'Edible oil refinery', 'Samora Machel, Dondo, Sofala', '+258 851 818 181'],
  ['DRC', 'ARV Energy SARL', 'Fuel retail and bulk', '2099 Avenue Tshangelele, Lubumbashi, Haut-Katanga'],
  ['DRC', 'Karan Investment SARL', 'Fuel retail', 'N° 5069 Avenue Maisha, Quartier Maisha, Lubumbashi'],
  ['Rwanda', 'Karan Petroleum Rwanda Limited', 'Fuel retail', 'Kimironko, Gasabo, Kigali'],
  ['Tanzania', 'Karan Petroleum Limited', 'Importation', '10th Floor, NHC House, Samora Avenue, Dar es Salaam'],
  ['Gabon', 'Karan Investments Gabon SARL', 'Importation', 'Alenakiri, Owendo, Libreville'],
  ['Ivory Coast', 'Abidjan office', 'West Africa', 'Route du Lycée Technique, BT.G2.198, Cocody, Abidjan'],
  ['Zimbabwe', 'Harare office', 'Southern Africa', '52 Glamorgan Avenue, Belvedere, Harare'],
  ['Malawi', 'Lilongwe office', 'Central Africa', 'P.O. Box 1778, Lilongwe'],
  ['India', 'Back-office support centre', 'Accounts and shared services', 'C-509, West Wing, Stratum @ Venus Grounds, Nehrunagar, Ahmedabad 380015']
];

export const JOBS = [
  ['Logistic Manager', 'Gabon', 'Operations'], ['Business Development Manager', 'Malawi', 'Sales & Marketing'], ['Civil Engineer', 'Zambia', 'Construction'],
  ['Retail Manager', 'Dubai', 'Retail'], ['Logistic Head', 'Zambia', 'Logistics & Supply Chain'], ['Assistant Account Manager', 'Ahmedabad', 'Accounts'],
  ['Sr. Account Executive', 'Ahmedabad', 'Accounts'], ['Sr. Account Payable Executive', 'Ahmedabad', 'Accounts'], ['Sr. Account Receivable Executive', 'Ahmedabad', 'Accounts'], ['Jr. Account Executive', 'Ahmedabad', 'Accounts']
];

export const PEOPLE = [
  ['Sanil Asrani', 'Cluster CEO, Growth', 'img/p-sanil.webp', 'DRC Sales Head in 2021, country CEO the same year, Cluster CEO in 2024.'],
  ['Anita Tembo', 'Fleet management, Zambia', 'img/p-anita.webp', 'Took on 10 trucks in 2020. Four years later: 109.'],
  ['Mehul Sheth', 'Managing Director, Mozambique', 'img/p-mehul.webp', 'General Manager in 2021, Managing Director in 2023.'],
  ['Nisarg Shah', 'Africa Logistics Head', 'img/p-nisarg.webp', 'Here since 2020; now leads logistics across Africa.'],
  ['Uwineza Diane', 'Station Manager, Rwanda', 'img/p-diane.webp', 'Pump attendant to station manager in six months.'],
  ['Shaswat Karki', 'CEO, Rwanda', 'img/p-shaswat.webp', 'Finance Controller in 2020; now leads Rwanda.'],
  ['Eldorado Muhai', 'HR Manager, Mozambique', 'img/p-eldorado.webp', 'Earned a law degree while working; promoted to HR Manager.'],
  ['Niyomugabo Samuel', 'Station Manager, Rwanda', 'img/p-samuel.webp', 'Assistant manager in seven months; now runs a station.']
];

export const NEWS = [
  { date: '18 March 2026', tag: 'Karan Energy · Zambia', title: 'A new station in Mufulira', lead: 'Modern facilities, digital payments and new local jobs.', body: 'Our newest fuel service station opened in Mufulira on the Copperbelt. It brings quality fuel, modern facilities and digital payments, and it created new jobs for local residents. Thank you, Mufulira, for welcoming us.', img: 'img/muf-1.webp' },
  { date: '2026', tag: 'Karan Energy · Zambia', title: 'Batoka opens its doors', lead: 'The community turned out in force for the launch.', body: 'Local leaders, customers and our team celebrated the opening of Karan Petroleum in Batoka.', img: 'img/v-batoka-crowd.webp', link: SITE.youtube.batoka, linkText: 'Watch the film' },
  { date: '2026', tag: 'Karan Energy · Zambia', title: 'Grand opening in Sinda', lead: 'Ribbon cutting, dancing and the first customers.', body: 'The Sinda station opened with a ceremony for the community and our first customers.', img: 'img/v-sinda.webp', link: SITE.youtube.sinda, linkText: 'Watch the film' },
  { date: '2026', tag: 'People', title: 'Six years, one family', lead: 'Our 6th Annual Event honoured the people behind our milestones.', body: 'The whole Karan family came together to celebrate the year. Our Best Employee, a Station Manager, was rewarded with a car.', img: 'img/team-forecourt.webp' },
  { date: '2026', tag: 'Community · Kasama', title: 'Chikuku Orphanage', lead: 'Learning essentials, comfort and mealie meal for the children.', body: 'Our team visited Chikuku Orphanage in Kasama with learning essentials, comfort and mealie meal. Even a small gesture can make a big difference.', img: 'img/csr-kids2.webp' },
  { date: '2026', tag: 'Karan Logistics · Zambia', title: 'Karan X: fuel to your site', lead: 'Quality-checked fuel, delivered where you work.', body: 'Karan X Xpress Fuel Delivery brings quality-checked fuel to sites across Zambia. To order, call +260 573 211 571.', img: 'img/attendant2.webp' }
];

export const PARTNER = {
  dealer: { title: 'Become a dealer', icon: 'store', lead: 'Run a Karan Petroleum station with our brand, supply and training behind you.', steps: ['Apply online', 'Meet the retail team', 'Site and business review', 'Agreement and launch'], team: 'MD Office and Retail Head', sla: '3 working days',
    fields: [['Full name', 'text', 1, 'name'], ['Email', 'email', 1, 'email'], ['Phone', 'tel', 1, 'tel'], ['Country', 'country', 1], ['Do you own a site?', ['Yes, I own a site', 'No, I need a site', 'I run a station today'], 1], ['Investment available (USD)', 'text', 0]] },
  land: { title: 'Host a station', icon: 'land', lead: 'Own a plot on a busy road? Lease or partner with us to build a modern station.', steps: ['Submit your site', 'Site visit', 'Commercial offer', 'Build and open'], team: 'Projects team', sla: '5 working days',
    fields: [['Full name', 'text', 1, 'name'], ['Phone', 'tel', 1, 'tel'], ['Country', 'country', 1], ['Nearest town', 'text', 1], ['Plot size (m²)', 'number', 0], ['Road frontage (m)', 'number', 0]] },
  bulk: { title: 'Bulk & fleet', icon: 'truck', lead: 'Diesel and petrol for mining, transport, construction and agriculture.', steps: ['Tell us your needs', 'Same-day quote', 'Supply agreement', 'Delivery to site'], team: 'Bulk Sales, by country', sla: 'Same day',
    fields: [['Company', 'text', 1, 'organization'], ['Contact person', 'text', 1, 'name'], ['Email', 'email', 1, 'email'], ['Country', 'country', 1], ['Product', ['Diesel', 'Petrol', 'Both'], 1], ['Monthly volume (litres)', 'number', 1]] },
  supplier: { title: 'Supplier registration', icon: 'doc', lead: 'Register once with our central procurement desk for opportunities across the group.', steps: ['Register', 'Upload documents', 'Evaluation', 'Approved vendor list'], team: 'Central procurement desk', sla: '5 working days',
    fields: [['Company', 'text', 1, 'organization'], ['Email', 'email', 1, 'email'], ['Country', 'country', 1], ['Category', ['Petroleum products', 'Equipment and spares', 'Construction', 'Logistics services', 'IT and services', 'Other'], 1], ['Company profile (PDF, max 10 MB)', 'file:.pdf:10', 0]] },
  aura: { title: 'Aura distributor', icon: 'box', lead: 'Distribute Aura, Avo and Eva oils in new territories.', steps: ['Apply', 'Territory review', 'Trial order', 'Agreement'], team: 'Agro Sales', sla: '3 working days',
    fields: [['Business name', 'text', 1, 'organization'], ['Contact person', 'text', 1, 'name'], ['Phone', 'tel', 1, 'tel'], ['Country', 'country', 1], ['Territory', 'text', 1], ['Monthly volume (cartons)', 'number', 0]] }
};

export const MAP_HUBS = { Zambia: 'Lusaka', Mozambique: 'Maputo', DRC: 'Lubumbashi', Rwanda: 'Kigali', Tanzania: 'Dar es Salaam', Gabon: 'Libreville', Malawi: 'Lilongwe', Zimbabwe: 'Harare', 'Ivory Coast': 'Abidjan' };

/* Approximate station positions [lat, lng] for the indicative station map (replace with surveyed
   coordinates from the karan.ae locator when available). Keyed by station name. */
export const STATION_LL = {
  'Linda': [-15.47, 28.25], 'Mumbwa': [-14.98, 27.06], 'Mungwi': [-10.17, 31.37], 'Choma': [-16.81, 26.98], 'Chongwe': [-15.33, 28.68],
  'Shimabala, Kafue': [-15.73, 28.29], 'Kitwe': [-12.80, 28.21], '12 Miles': [-15.27, 28.36], '70/70': [-15.41, 28.33], 'Ibex': [-15.39, 28.38],
  'Meanwood': [-15.32, 28.30], 'Zambezi': [-15.37, 28.27], 'Mazabuka': [-15.86, 27.75], 'Mbereshi': [-9.73, 28.77], 'Mkushi': [-13.62, 29.39],
  'Mpongwe': [-13.51, 28.15], 'Ndola': [-12.97, 28.64], 'Solwezi': [-12.17, 26.39], 'Mufulira': [-12.55, 28.24], 'Kasama': [-10.21, 31.18],
  'Ponta Gea, Beira': [-19.84, 34.84], 'Parque EN4, Boane': [-26.04, 32.33], 'Changara Truck Park': [-16.83, 33.27], 'Chibuto': [-24.69, 33.53],
  'Mafambisse, Dondo': [-19.36, 34.83], 'Gorongosa': [-18.68, 34.07], 'Inchope': [-19.20, 33.94], 'Kumbeza': [-25.76, 32.66], 'Macaneta': [-25.70, 32.76],
  'Magawanine': [-25.90, 32.58], 'Mahotas': [-25.88, 32.63], 'Matola Gare': [-25.83, 32.45], 'Maxixe': [-23.86, 35.35], 'Mossurize': [-20.47, 32.77],
  'Nampula': [-15.12, 39.27], 'Nhamatanda 1': [-19.27, 34.17], 'Nhamatanda 2': [-19.30, 34.21],
  'Kalaka Ngombe, Kolwezi': [-10.69, 25.43], 'Kolwezi': [-10.73, 25.50], 'Likasi': [-10.98, 26.73],
  'Av. de la Révolution, Lubumbashi': [-11.66, 27.48], 'Biayi, Lubumbashi': [-11.69, 27.45], 'Golf Katumbi, Lubumbashi': [-11.64, 27.50],
  'Golf Maisha, Lubumbashi': [-11.63, 27.46], 'Mwenge, Lubumbashi': [-11.70, 27.51], 'N1 Luano, Lubumbashi': [-11.61, 27.55], 'Route Karavia, Lubumbashi': [-11.68, 27.42],
  'Kicukiro': [-1.97, 30.10], 'Kimironko': [-1.95, 30.13], 'Masaka': [-2.00, 30.19], 'Rebero': [-1.99, 30.06], 'Rubavu': [-1.68, 29.26], 'Rusizi': [-2.48, 28.91],
  'Area 55, Lumbadzi': [-13.79, 33.78], 'Mponela': [-13.53, 33.74], 'Bulawayo': [-20.15, 28.58]
};
