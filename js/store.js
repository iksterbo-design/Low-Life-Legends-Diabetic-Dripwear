// ==========================================================================
//  LOW LIFE LEGENDS™  •  Diabetic Dripwear — 33-Tee Catalog Data
//  store.js — single source of truth for every tee, colorway, preset & lore
// ==========================================================================

const CATALOG = [
  // ── A. Core Age-Group Line (9) ──────────────────────────────
  {
    id: 'a1', cat: 'Adults', role: 'Adult', line: 'Adults',
    name: 'OG Silver Drip on Jet Black',
    fit: 'Heavyweight Street Fit', colorway: 'OG Black & Silver', graphic: 'drip', price: 34,
    baseHex: '#08090C', accentHex: '#B8BCC2', badgeText: '97 mg/dL',
    backHeadline: 'LOW LiFE LEGENDS™ · OG DRIP',
    desc: 'Liquid chrome silver DIABETIC LIFE™ chest piece on 230 GSM jet-black combed cotton with woven Lil Drip sleeve badge.'
  },
  {
    id: 'a2', cat: 'Adults', role: 'Adult', line: 'Adults',
    name: 'Volt Yellow & Hot Pink Graffiti Burst',
    fit: 'Boxy Drop-Shoulder Fit', colorway: 'Graffiti Pop', graphic: 'bolt', price: 36,
    baseHex: '#08090C', accentHex: '#FFE600', badgeText: 'VOLT 97',
    backHeadline: 'FEARLESS DIABETIC WARRIOR',
    desc: 'High-voltage aerosol burst in Volt Yellow #FFE600 and Hot Pink #FF148A with 3D extruded wildstyle lettering.'
  },
  {
    id: 'a3', cat: 'Adults', role: 'Adult', line: 'Adults',
    name: 'Petrol Blue & Electric Cyan Splatter',
    fit: 'Classic Crew Fit', colorway: 'Graffiti Pop', graphic: 'cyan', price: 34,
    baseHex: '#0D3B52', accentHex: '#00D4FF', badgeText: 'WAVE 97',
    backHeadline: 'PETROL ALLEY LEGENDS™',
    desc: 'Deep Petrol #0D3B52 heavyweight tee blasted with Electric Cyan spray tags, drip arrows, and 97 mg/dL sleeve crest.'
  },
  {
    id: 't1', cat: 'Teenagers', role: 'Teen', line: 'Teenagers',
    name: 'Lil Drip Pink Camo Edition',
    fit: 'Skate/Street Fit', colorway: 'Graffiti Pop', graphic: 'pinkcamo', price: 34,
    baseHex: '#180914', accentHex: '#FF148A', badgeText: 'LIL DRIP',
    backHeadline: 'LIL DRIP™ PINK CAMO CREW',
    desc: 'Inspired directly by Lil Drip’s iconic hot-pink & black street camo hoodie with glowing 97 mg/dL meter graphic.'
  },
  {
    id: 't2', cat: 'Teenagers', role: 'Teen', line: 'Teenagers',
    name: '97 mg/dL Legend Bubble Tee',
    fit: 'Hype Oversized Fit', colorway: 'OG Black & Silver', graphic: 'legend', price: 34,
    baseHex: '#08090C', accentHex: '#FFE600', badgeText: '97 LEGEND',
    backHeadline: 'DIALED IN AT 97 MG/DL',
    desc: 'Oversized hype fit featuring the iconic 97 mg/dL glucometer shield, crown halo, and metallic silver drip accents.'
  },
  {
    id: 't3', cat: 'Teenagers', role: 'Teen', line: 'Teenagers',
    name: 'Neon Spray Tag Edition',
    fit: 'Relaxed Street Fit', colorway: 'Graffiti Pop', graphic: 'tag', price: 32,
    baseHex: '#071E2B', accentHex: '#00D4FF', badgeText: 'NEON TAG',
    backHeadline: 'STREETS CERTIFIED · 97 MG/DL',
    desc: 'Night-alley stencil tag with triple claw marks, neon cyan-to-magenta gradient mist, and relaxed skate silhouette.'
  },
  {
    id: 'k1', cat: 'Kids', role: 'Kid', line: 'Kids',
    name: 'Lil Drip Mascot Hero Tee',
    fit: 'Youth Street Fit', colorway: 'Graffiti Pop', graphic: 'legend', price: 28,
    baseHex: '#0D3B52', accentHex: '#FFE600', badgeText: 'HERO 97',
    backHeadline: 'LIL DRIP™ YOUNG LEGEND',
    desc: 'Built for the youngest diabetic warriors — soft 230 GSM cotton with the full-color Lil Drip mascot crest front and center.'
  },
  {
    id: 'k2', cat: 'Kids', role: 'Kid', line: 'Kids',
    name: 'Mini Legend Spray-Paint Tee',
    fit: 'Youth Street Fit', colorway: 'OG Black & Silver', graphic: 'drip', price: 28,
    baseHex: '#08090C', accentHex: '#B8BCC2', badgeText: 'MINI OG',
    backHeadline: 'MINI LOW LiFE LEGEND™',
    desc: 'Youth edition of the flagship OG Silver Drip tee with extra-soft seams designed for all-day CGM and pump comfort.'
  },
  {
    id: 'k3', cat: 'Kids', role: 'Kid', line: 'Kids',
    name: 'Pink Camo Hoodie Match Tee',
    fit: 'Youth Street Fit', colorway: 'Graffiti Pop', graphic: 'pinkcamo', price: 28,
    baseHex: '#180914', accentHex: '#FF148A', badgeText: 'CAMO KID',
    backHeadline: 'DRIPPED OUT AT 97 MG/DL',
    desc: 'Hot-pink & plum street camo pattern matching Lil Drip’s signature hoodie with volt yellow crown and splatter details.'
  },

  // ── B. Family & Crew Supporter Roles (12 × 2 = 24) ──────────
  // Siblings
  {
    id: 'sib-og', cat: 'Crew', role: 'Siblings', line: 'Family & Crew',
    name: 'Sibling Squad — OG Silver',
    fit: 'Youth-Adult Street Fit', colorway: 'OG Black & Silver', graphic: 'drip', price: 30,
    baseHex: '#08090C', accentHex: '#B8BCC2', badgeText: 'SIBLINGS',
    backHeadline: 'SIBLING SQUAD · ALWAYS ON WATCH',
    desc: 'Metallic silver drip print with SIBLING SQUAD sleeve crest — repping brothers and sisters who have their warrior’s back.'
  },
  {
    id: 'sib-pop', cat: 'Crew', role: 'Siblings', line: 'Family & Crew',
    name: 'Sibling Squad — Graffiti Pop',
    fit: 'Youth-Adult Street Fit', colorway: 'Graffiti Pop', graphic: 'bolt', price: 30,
    baseHex: '#08090C', accentHex: '#FFE600', badgeText: 'SIBLINGS',
    backHeadline: 'SIBLING SQUAD · 97 MG/DL CREW',
    desc: 'Volt yellow & hot pink aerosol burst edition for brothers and sisters in the Low Life Legends™ inner circle.'
  },
  // Family
  {
    id: 'fam-og', cat: 'Crew', role: 'Family', line: 'Family & Crew',
    name: 'Family Legends — OG Silver',
    fit: 'Youth-Adult Street Fit', colorway: 'OG Black & Silver', graphic: 'drip', price: 30,
    baseHex: '#08090C', accentHex: '#B8BCC2', badgeText: 'FAMILY',
    backHeadline: 'BLOOD & INSULIN · FAMILY LEGENDS',
    desc: 'Clean chrome-silver drip chest print with FAMILY EDITION back banner for aunts, uncles, cousins, and the whole bloodline.'
  },
  {
    id: 'fam-pop', cat: 'Crew', role: 'Family', line: 'Family & Crew',
    name: 'Family Legends — Graffiti Pop',
    fit: 'Youth-Adult Street Fit', colorway: 'Graffiti Pop', graphic: 'bolt', price: 30,
    baseHex: '#0D3B52', accentHex: '#FFE600', badgeText: 'FAMILY',
    backHeadline: 'WHOLE FAMILY LEGENDS™',
    desc: 'Full-spectrum graffiti pop tee uniting the entire family at walk days, checkups, and every day in between.'
  },
  // Girlfriend
  {
    id: 'gf-og', cat: 'Partners', role: 'Girlfriend', line: 'Family & Crew',
    name: 'Ride-or-Die Girlfriend — OG Silver',
    fit: 'Teens-Adult Fit', colorway: 'OG Black & Silver', graphic: 'drip', price: 32,
    baseHex: '#08090C', accentHex: '#B8BCC2', badgeText: 'GIRLFRIEND',
    backHeadline: 'RIDE-OR-DIE GIRLFRIEND · 97 CREW',
    desc: 'Sleek jet-black & silver drip edition for the ride-or-die girlfriend who knows every low alert and juice-box stash.'
  },
  {
    id: 'gf-pop', cat: 'Partners', role: 'Girlfriend', line: 'Family & Crew',
    name: 'Ride-or-Die Girlfriend — Graffiti Pop',
    fit: 'Teens-Adult Fit', colorway: 'Graffiti Pop', graphic: 'pinkcamo', price: 32,
    baseHex: '#180914', accentHex: '#FF148A', badgeText: 'GIRLFRIEND',
    backHeadline: 'RIDE-OR-DIE GIRLFRIEND™',
    desc: 'Hot pink & electric cyan spray-pop edition with Girlfriend role badge and 97 mg/dL heart-drip emblem.'
  },
  // Boyfriend
  {
    id: 'bf-og', cat: 'Partners', role: 'Boyfriend', line: 'Family & Crew',
    name: 'Ride-or-Die Boyfriend — OG Silver',
    fit: 'Teens-Adult Fit', colorway: 'OG Black & Silver', graphic: 'drip', price: 32,
    baseHex: '#08090C', accentHex: '#B8BCC2', badgeText: 'BOYFRIEND',
    backHeadline: 'RIDE-OR-DIE BOYFRIEND · 97 CREW',
    desc: 'Heavyweight black & chrome-silver drip tee for the boyfriend who never misses a CGM beep.'
  },
  {
    id: 'bf-pop', cat: 'Partners', role: 'Boyfriend', line: 'Family & Crew',
    name: 'Ride-or-Die Boyfriend — Graffiti Pop',
    fit: 'Teens-Adult Fit', colorway: 'Graffiti Pop', graphic: 'cyan', price: 32,
    baseHex: '#0D3B52', accentHex: '#00D4FF', badgeText: 'BOYFRIEND',
    backHeadline: 'RIDE-OR-DIE BOYFRIEND™',
    desc: 'Electric cyan & volt yellow street-tag tee built for the ultimate supportive partner.'
  },
  // Husband
  {
    id: 'hus-og', cat: 'Partners', role: 'Husband', line: 'Family & Crew',
    name: 'Legendary Husband — OG Silver',
    fit: 'Adult Heavyweight Fit', colorway: 'OG Black & Silver', graphic: 'legend', price: 34,
    baseHex: '#08090C', accentHex: '#B8BCC2', badgeText: 'HUSBAND',
    backHeadline: 'LEGENDARY HUSBAND · GUARDIAN 97',
    desc: 'Heavyweight 230 GSM black tee with the 97 mg/dL crest and LEGENDARY HUSBAND sleeve & back markings.'
  },
  {
    id: 'hus-pop', cat: 'Partners', role: 'Husband', line: 'Family & Crew',
    name: 'Legendary Husband — Graffiti Pop',
    fit: 'Adult Heavyweight Fit', colorway: 'Graffiti Pop', graphic: 'bolt', price: 34,
    baseHex: '#08090C', accentHex: '#FFE600', badgeText: 'HUSBAND',
    backHeadline: 'LEGENDARY HUSBAND™',
    desc: 'Bold volt-and-magenta graffiti burst celebrating the husband standing strong in every blood-sugar battle.'
  },
  // Wife
  {
    id: 'wif-og', cat: 'Partners', role: 'Wife', line: 'Family & Crew',
    name: 'Legendary Wife — OG Silver',
    fit: 'Adult Heavyweight Fit', colorway: 'OG Black & Silver', graphic: 'legend', price: 34,
    baseHex: '#08090C', accentHex: '#B8BCC2', badgeText: 'WIFE',
    backHeadline: 'LEGENDARY WIFE · QUEEN OF 97',
    desc: 'Metallic silver & volt 97 mg/dL crest tee honoring the wife who keeps the whole house dialed in.'
  },
  {
    id: 'wif-pop', cat: 'Partners', role: 'Wife', line: 'Family & Crew',
    name: 'Legendary Wife — Graffiti Pop',
    fit: 'Adult Heavyweight Fit', colorway: 'Graffiti Pop', graphic: 'pinkcamo', price: 34,
    baseHex: '#180914', accentHex: '#FF148A', badgeText: 'WIFE',
    backHeadline: 'LEGENDARY WIFE™',
    desc: 'Vibrant hot-pink & volt yellow spray-paint edition with crowned WIFE sleeve badge.'
  },
  // Stepdad
  {
    id: 'step-og', cat: 'Parents', role: 'Stepdad', line: 'Family & Crew',
    name: 'Bonus Legend Stepdad — OG Silver',
    fit: 'Adult Heavyweight Fit', colorway: 'OG Black & Silver', graphic: 'drip', price: 32,
    baseHex: '#08090C', accentHex: '#B8BCC2', badgeText: 'STEPDAD',
    backHeadline: 'BONUS LEGEND STEPDAD · STEPPED UP',
    desc: 'Because stepping up for a diabetic kid makes you a legend for life — OG Silver Drip on heavyweight jet black.'
  },
  {
    id: 'step-pop', cat: 'Parents', role: 'Stepdad', line: 'Family & Crew',
    name: 'Bonus Legend Stepdad — Graffiti Pop',
    fit: 'Adult Heavyweight Fit', colorway: 'Graffiti Pop', graphic: 'cyan', price: 32,
    baseHex: '#0D3B52', accentHex: '#00D4FF', badgeText: 'STEPDAD',
    backHeadline: 'BONUS LEGEND STEPDAD™',
    desc: 'Petrol blue & electric cyan spray-tag edition with STEPDAD role crest and 97 mg/dL back stamp.'
  },
  // Mom
  {
    id: 'mom-og', cat: 'Parents', role: 'Mom', line: 'Family & Crew',
    name: 'Warrior Mom — OG Silver',
    fit: 'Adult Heavyweight Fit', colorway: 'OG Black & Silver', graphic: 'drip', price: 32,
    baseHex: '#08090C', accentHex: '#B8BCC2', badgeText: 'MOM',
    backHeadline: 'WARRIOR MOM · 3AM GLUCOSE CHECKER',
    desc: 'Dedicated to the 3 AM carb-counting, sensor-changing Warrior Mom — metallic silver drip on jet black.'
  },
  {
    id: 'mom-pop', cat: 'Parents', role: 'Mom', line: 'Family & Crew',
    name: 'Warrior Mom — Graffiti Pop',
    fit: 'Adult Heavyweight Fit', colorway: 'Graffiti Pop', graphic: 'bolt', price: 32,
    baseHex: '#180914', accentHex: '#FF148A', badgeText: 'MOM',
    backHeadline: 'DIABETIC WARRIOR MOM™',
    desc: 'Hot pink, volt yellow & cyan graffiti pop tee made for the loudest, proudest Mom in the clinic and on the block.'
  },
  // Dad
  {
    id: 'dad-og', cat: 'Parents', role: 'Dad', line: 'Family & Crew',
    name: 'Warrior Dad — OG Silver',
    fit: 'Adult Heavyweight Fit', colorway: 'OG Black & Silver', graphic: 'drip', price: 32,
    baseHex: '#08090C', accentHex: '#B8BCC2', badgeText: 'DAD',
    backHeadline: 'WARRIOR DAD · PROTECTOR OF 97',
    desc: 'Heavyweight 230 GSM black tee with liquid chrome DIABETIC LIFE™ chest graphic and WARRIOR DAD sleeve crest.'
  },
  {
    id: 'dad-pop', cat: 'Parents', role: 'Dad', line: 'Family & Crew',
    name: 'Warrior Dad — Graffiti Pop',
    fit: 'Adult Heavyweight Fit', colorway: 'Graffiti Pop', graphic: 'bolt', price: 32,
    baseHex: '#08090C', accentHex: '#FFE600', badgeText: 'DAD',
    backHeadline: 'DIABETIC WARRIOR DAD™',
    desc: 'Volt yellow & hot pink wildstyle burst for the Dad who wears his warrior’s fight on his chest.'
  },
  // Grandma
  {
    id: 'gma-og', cat: 'Grandparents', role: 'Grandma', line: 'Family & Crew',
    name: 'OG Grandma — Silver Drip',
    fit: 'Adult Classic Fit', colorway: 'OG Black & Silver', graphic: 'drip', price: 32,
    baseHex: '#08090C', accentHex: '#B8BCC2', badgeText: 'GRANDMA',
    backHeadline: 'OG GRANDMA · SPOILS AT 97 MG/DL',
    desc: 'Classic silver drip print with OG GRANDMA badge — because Grandma’s love keeps the whole crew steady.'
  },
  {
    id: 'gma-pop', cat: 'Grandparents', role: 'Grandma', line: 'Family & Crew',
    name: 'OG Grandma — Graffiti Pop',
    fit: 'Adult Classic Fit', colorway: 'Graffiti Pop', graphic: 'cyan', price: 32,
    baseHex: '#0D3B52', accentHex: '#00D4FF', badgeText: 'GRANDMA',
    backHeadline: 'OG GRANDMA LEGEND™',
    desc: 'Electric cyan & magenta spray-paint pop tee so Grandma can flex streetwear pride with the grandkids.'
  },
  // Grandpa
  {
    id: 'gpa-og', cat: 'Grandparents', role: 'Grandpa', line: 'Family & Crew',
    name: 'OG Grandpa — Silver Drip',
    fit: 'Adult Classic Fit', colorway: 'OG Black & Silver', graphic: 'drip', price: 32,
    baseHex: '#08090C', accentHex: '#B8BCC2', badgeText: 'GRANDPA',
    backHeadline: 'OG GRANDPA · DAY-ONE LEGEND',
    desc: 'Timeless jet-black & metallic silver drip tee with bold OG GRANDPA sleeve and back insignia.'
  },
  {
    id: 'gpa-pop', cat: 'Grandparents', role: 'Grandpa', line: 'Family & Crew',
    name: 'OG Grandpa — Graffiti Pop',
    fit: 'Adult Classic Fit', colorway: 'Graffiti Pop', graphic: 'bolt', price: 32,
    baseHex: '#08090C', accentHex: '#FFE600', badgeText: 'GRANDPA',
    backHeadline: 'OG GRANDPA LEGEND™',
    desc: 'Volt yellow & hot pink graffiti pop tee for the coolest Grandpa in the crew.'
  },
  // Friends
  {
    id: 'fri-og', cat: 'Crew', role: 'Friends', line: 'Family & Crew',
    name: 'Day-One Friends Crew — OG Silver',
    fit: 'Youth-Adult Street Fit', colorway: 'OG Black & Silver', graphic: 'drip', price: 30,
    baseHex: '#08090C', accentHex: '#B8BCC2', badgeText: 'FRIENDS',
    backHeadline: 'DAY-ONE FRIENDS CREW · GOT YOUR SIX',
    desc: 'For the best friends at school and on the block who know how to spot a low and hype up a 97 mg/dL check.'
  },
  {
    id: 'fri-pop', cat: 'Crew', role: 'Friends', line: 'Family & Crew',
    name: 'Day-One Friends Crew — Graffiti Pop',
    fit: 'Youth-Adult Street Fit', colorway: 'Graffiti Pop', graphic: 'bolt', price: 30,
    baseHex: '#071E2B', accentHex: '#FFE600', badgeText: 'FRIENDS',
    backHeadline: 'DAY-ONE FRIENDS CREW™',
    desc: 'Neon spray-paint burst tee for the homies repping Diabetic Dripwear alongside their legend.'
  },
];

// ── Derived lookups ──
const CATALOG_BY_ID = Object.fromEntries(CATALOG.map(t => [t.id, t]));

const IN_STOCK = new Set(CATALOG.map(t => t.id));

// Stock state (simple toggle; in production this syncs to a backend)
const STOCK = new Map();
IN_STOCK.forEach(id => STOCK.set(id, true));

const ROLES = [
  'Adult', 'Teen', 'Kid', 'Mom', 'Dad', 'Stepdad',
  'Siblings', 'Family', 'Grandma', 'Grandpa',
  'Girlfriend', 'Boyfriend', 'Husband', 'Wife', 'Friends'
];

const SIZES = [
  'Youth XS', 'Youth S', 'Youth M', 'Youth L', 'Youth XL',
  'Teen S', 'Teen M', 'Teen L', 'Teen XL',
  'Adult S', 'Adult M', 'Adult L', 'Adult XL', 'Adult 2XL', 'Adult 3XL', 'Adult 4XL'
];

const GRAPHIC_STYLES = [
  { id: 'drip',     label: 'OG Silver Drip',       color: '#B8BCC2', desc: 'Liquid chrome silver & volt yellow DIABETIC LIFE™ drip print' },
  { id: 'bolt',     label: 'Volt Yellow Burst',    color: '#FFE600', desc: '3D wildstyle graffiti letters with volt lightning & magenta shadow' },
  { id: 'pinkcamo', label: 'Lil Drip Pink Camo',   color: '#FF148A', desc: 'Hot-pink & black street camo pattern with crown & 97 mg/dL tag' },
  { id: 'cyan',     label: 'Electric Cyan Wave',   color: '#00D4FF', desc: 'Cyan spray-paint throw-up with aerosol splatter & street arrows' },
  { id: 'legend',   label: '97 mg/dL Legend Crest',color: '#FFE600', desc: 'Iconic Lil Drip mascot shield holding the 97 mg/dL glucose meter' },
  { id: 'tag',      label: 'Neon Stencil Tag',     color: '#00D4FF', desc: 'Raw street stencil tag with triple claw marks & aerosol mist' },
];

const BASE_COLORS = [
  { id: 'black',  name: 'Jet Black',         hex: '#08090C', text: '#FFFFFF' },
  { id: 'petrol', name: 'Petrol Alley Blue', hex: '#0D3B52', text: '#FFFFFF' },
  { id: 'alley',  name: 'Night Alley Navy',  hex: '#071E2B', text: '#FFFFFF' },
  { id: 'camo',   name: 'Hot Pink Camo',     hex: '#3A0A28', text: '#FFFFFF' },
  { id: 'olive',  name: 'Storm Olive',       hex: '#2F3624', text: '#FFFFFF' },
  { id: 'white',  name: 'Crisp White',       hex: '#F5F1E6', text: '#08090C' },
];

const COLORWAY_OPTIONS = [
  { id: 'OG Black & Silver', label: 'OG Black & Silver Drip',  desc: 'Classic metallic silver/chrome print on dark heavyweight tee' },
  { id: 'Graffiti Pop',      label: 'Spray-Paint Graffiti Pop', desc: 'Volt + magenta + cyan aerosol bubble print' },
];

// ── Brand asset config (image uploader & showcase) ───────────
const BRAND_ASSETS = [
  {
    id: 'drip-logo',
    label: 'DIABETIC LIFE™ Drip Logo',
    short: 'Drip Chest Logo',
    file: 'assets/logo/diabetic-life-drip-logo.png',
    desc: 'Flagship front chest emblem — 3D metallic silver & volt yellow dripping block typography.'
  },
  {
    id: 'wordmark',
    label: 'LOW LIFE LEGENDS™ Arched Wordmark',
    short: 'Arched Wordmark',
    file: 'assets/logo/low-life-legends-arched.png',
    desc: 'Full-back arched graffiti wordmark with hot pink 3D extrusions and electric cyan drips.'
  },
  {
    id: 'mascot',
    label: 'LIL DRIP™ Mascot Crest (97 mg/dL)',
    short: 'Lil Drip Crest',
    file: 'assets/logo/lil-drip-mascot-crest.png',
    desc: 'Official mascot crest — Lil Drip in his signature pink camo hoodie holding the 97 mg/dL meter.'
  },
];

// ── Category filter groups ───────────────────────────────────
const FILTER_GROUPS = [
  { id: 'all',          label: 'All Tees',     count: CATALOG.length },
  { id: 'adults',       label: 'Adults',       count: CATALOG.filter(t => t.cat === 'Adults').length },
  { id: 'teens',        label: 'Teenagers',    count: CATALOG.filter(t => t.cat === 'Teenagers').length },
  { id: 'kids',         label: 'Kids',         count: CATALOG.filter(t => t.cat === 'Kids').length },
  { id: 'parents',      label: 'Parents',      count: CATALOG.filter(t => t.cat === 'Parents').length },
  { id: 'grandparents', label: 'Grandparents', count: CATALOG.filter(t => t.cat === 'Grandparents').length },
  { id: 'partners',     label: 'Partners',     count: CATALOG.filter(t => t.cat === 'Partners').length },
  { id: 'crew',         label: 'Crew',         count: CATALOG.filter(t => t.cat === 'Crew').length },
];

// ── Curated Family Crew Bundle Presets ───────────────────────
const BUNDLE_PRESETS = [
  {
    id: 'whole-family-5',
    title: 'Whole Family Legends 5-Pack',
    badge: '25% OFF · Most Popular',
    desc: 'Kid Hero + Warrior Mom + Warrior Dad + Sibling Squad + OG Grandma',
    items: [
      { id: 'k1',      size: 'Youth M' },
      { id: 'mom-pop', size: 'Adult M' },
      { id: 'dad-og',  size: 'Adult L' },
      { id: 'sib-pop', size: 'Teen M'  },
      { id: 'gma-og',  size: 'Adult M' },
    ]
  },
  {
    id: 'parents-kid-3',
    title: 'Core Trio (Kid + Mom + Dad)',
    badge: '15% OFF · Starter Pack',
    desc: 'Lil Drip Mascot Kid Tee + Warrior Mom + Warrior Dad',
    items: [
      { id: 'k1',      size: 'Youth M' },
      { id: 'mom-og',  size: 'Adult M' },
      { id: 'dad-pop', size: 'Adult L' },
    ]
  },
  {
    id: 'bonus-grand-5',
    title: 'Extended Crew 5-Pack',
    badge: '25% OFF · Max Savings',
    desc: '97 mg/dL Teen + Mom + Bonus Legend Stepdad + OG Grandma + OG Grandpa',
    items: [
      { id: 't2',       size: 'Teen L'   },
      { id: 'mom-pop',  size: 'Adult M'  },
      { id: 'step-pop', size: 'Adult XL' },
      { id: 'gma-pop',  size: 'Adult M'  },
      { id: 'gpa-og',   size: 'Adult XL' },
    ]
  },
  {
    id: 'partners-crew-3',
    title: 'Ride-or-Die Partners + Day-One',
    badge: '15% OFF · Crew Pack',
    desc: 'OG Silver Adult + Legendary Wife + Legendary Husband',
    items: [
      { id: 'a1',      size: 'Adult L' },
      { id: 'wif-pop', size: 'Adult M' },
      { id: 'hus-og',  size: 'Adult L' },
    ]
  },
];

// ── Story step data ──────────────────────────────────────────
const STORY_STEPS = [
  {
    num: '01',
    title: 'The Origin',
    body: 'Low Life Legends™ began inside a real diabetic warrior’s home — transforming 3 AM finger-pricks, sensor swaps, and low-blood-sugar battles into fearless streetwear pride.'
  },
  {
    num: '02',
    title: 'The Face: Lil Drip',
    body: 'Lil Drip — inspired by the founder’s son — rocks his hot-pink camo hoodie and holds the meter steady at 97 mg/dL: proof that mastering diabetes makes you an everyday legend.'
  },
  {
    num: '03',
    title: 'The 33-Tee Crew Roll Call',
    body: 'Nobody fights T1D or T2D alone. Every tee carries the DIABETIC LIFE™ chest piece, the Lil Drip sleeve crest, and dedicated editions for Mom, Dad, Stepdad, Grandparents, Partners & Crew.'
  },
  {
    num: '04',
    title: '230 GSM Streetwear Armor',
    body: 'Cut from ultra-soft 230 GSM heavyweight combed cotton with drop-shoulder freedom so CGM sensors, Omnipods, and pump sites stay comfortable and snag-free all day.'
  },
];

// ── Diabetic Warrior FAQ ─────────────────────────────────────
const FAQ_ITEMS = [
  {
    q: 'Are the tees comfortable over CGM sensors and insulin pump sites?',
    a: '100%. Every tee is cut with a relaxed street fit and ultra-smooth interior combed cotton yarns so Dexcom, Libre, Omnipod, and tandem infusion sites never catch or chafe.'
  },
  {
    q: 'How does the Family Crew Bundle discount work?',
    a: 'Mix and match ANY 3 or more tees (across Youth, Teen, and Adult sizes, including custom Spray Lab tees!) to automatically unlock 15% OFF at 3+ tees and 25% OFF at 5+ tees.'
  },
  {
    q: 'What is the difference between OG Black & Silver and Graffiti Pop?',
    a: 'OG Black & Silver features liquid chrome/metallic silver DIABETIC LIFE™ drip graphics on dark tees. Graffiti Pop brings high-voltage Volt Yellow (#FFE600), Hot Pink (#FF148A), and Electric Cyan (#00D4FF) street art.'
  },
  {
    q: 'Why 97 mg/dL on Lil Drip’s glucose meter?',
    a: '97 mg/dL is that sweet-spot, steady-in-range number every diabetic warrior and parent celebrates after riding out a tough low or stubborn high.'
  },
];

// ── Back-in-stock alert log ──────────────────────────────────
const RESTOCK_LOG = [
  { id: 't1', at: '02:14', by: 'server' },
  { id: 'gpa-pop', at: '08:02', by: 'stock' },
];

// Export to globalThis so both Browser and Node CI require() have full access
Object.assign(globalThis, {
  CATALOG,
  CATALOG_BY_ID,
  IN_STOCK,
  STOCK,
  ROLES,
  SIZES,
  GRAPHIC_STYLES,
  BASE_COLORS,
  COLORWAY_OPTIONS,
  BRAND_ASSETS,
  FILTER_GROUPS,
  BUNDLE_PRESETS,
  STORY_STEPS,
  FAQ_ITEMS,
  RESTOCK_LOG,
});
