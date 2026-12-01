// ==========================================================================
//  LOW LIFE LEGENDS™  •  Diabetic Dripwear — 102-Shirt Flagship Catalog Data
//  34 Signature Designs × 3 Official Colorways = 102 Heavyweight Tees
//  store.js — single source of truth for every tee, colorway, role, preset & lore
// ==========================================================================

const COLORWAY_OPTIONS = [
  {
    id: 'OG Black & Silver',
    slug: 'og',
    short: 'OG Silver',
    label: 'OG Black & Silver Drip',
    baseHex: '#08090C',
    accentHex: '#B8BCC2',
    swatchHex: '#151922',
    ringHex: '#B8BCC2',
    desc: 'Heavyweight 230 GSM Jet Black cotton with liquid chrome silver & volt drip accents.',
  },
  {
    id: 'Petrol Electric Cyan',
    slug: 'cyan',
    short: 'Petrol Cyan',
    label: 'Petrol Alley & Electric Cyan',
    baseHex: '#0D3B52',
    accentHex: '#00D4FF',
    swatchHex: '#0D3B52',
    ringHex: '#00D4FF',
    desc: 'Deep Petrol Alley Blue 230 GSM cotton blasted with electric cyan & volt aerosol art.',
  },
  {
    id: 'Pink Camo Graffiti Pop',
    slug: 'pinkcamo',
    short: 'Pink Camo Pop',
    label: 'Lil Drip Pink Camo Pop',
    baseHex: '#1D0916',
    accentHex: '#FF148A',
    swatchHex: '#FF148A',
    ringHex: '#FFE600',
    desc: 'Hot-pink street camo energy inspired by Lil Drip’s hoodie with volt yellow & cyan hits.',
  },
];

// ── 34 Signature Designs (each produced in all 3 colorways = 102 shirts) ──
const DESIGN_LINES = [
  // ── 1. Adults (3 designs × 3 colors = 9 shirts) ───────────
  {
    designId: 'ad-01', cat: 'Adults', filterKey: 'adults', role: 'Adult', line: 'Adults Line',
    name: 'OG Liquid Drip Tee',
    fit: 'Heavyweight Street Fit', graphic: 'drip', price: 34, badgeText: '97 mg/dL',
    backHeadline: 'LOW LiFE LEGENDS™ · OG DRIP',
    desc: 'Flagship DIABETIC LIFE™ liquid drip chest piece on 230 GSM combed cotton with Lil Drip 97 mg/dL sleeve crest.'
  },
  {
    designId: 'ad-02', cat: 'Adults', filterKey: 'adults', role: 'Adult', line: 'Adults Line',
    name: 'Volt Wildstyle Burst Tee',
    fit: 'Boxy Drop-Shoulder Fit', graphic: 'bolt', price: 36, badgeText: 'VOLT 97',
    backHeadline: 'FEARLESS DIABETIC WARRIOR',
    desc: 'High-voltage aerosol burst with 3D extruded wildstyle lettering and boxy drop-shoulder drape.'
  },
  {
    designId: 'ad-03', cat: 'Adults', filterKey: 'adults', role: 'Adult', line: 'Adults Line',
    name: '97 mg/dL Legend Crest Tee',
    fit: 'Classic Heavyweight Crew', graphic: 'legend', price: 34, badgeText: 'LEGEND 97',
    backHeadline: 'DIALED IN AT 97 MG/DL',
    desc: 'Crowned 97 mg/dL glucometer shield front emblem celebrating daily diabetic mastery.'
  },

  // ── 2. Kids (3 designs × 3 colors = 9 shirts) ─────────────
  {
    designId: 'kd-01', cat: 'Kids', filterKey: 'kids', role: 'Kid', line: 'Kids Line',
    name: 'Lil Drip Mascot Hero Tee',
    fit: 'Youth Street Fit', graphic: 'legend', price: 28, badgeText: 'HERO 97',
    backHeadline: 'LIL DRIP™ YOUNG LEGEND',
    desc: 'Built for the youngest diabetic warriors — ultra-soft 230 GSM cotton with the crowned 97 mg/dL Lil Drip crest.'
  },
  {
    designId: 'kd-02', cat: 'Kids', filterKey: 'kids', role: 'Kid', line: 'Kids Line',
    name: 'Mini Legend Spray-Drip Tee',
    fit: 'Youth Street Fit', graphic: 'drip', price: 28, badgeText: 'MINI OG',
    backHeadline: 'MINI LOW LiFE LEGEND™',
    desc: 'Youth edition of our flagship DIABETIC LIFE™ drip tee with snag-free interior seams for CGM and pump comfort.'
  },
  {
    designId: 'kd-03', cat: 'Kids', filterKey: 'kids', role: 'Kid', line: 'Kids Line',
    name: 'Pink Camo Crown Kid Tee',
    fit: 'Youth Street Fit', graphic: 'pinkcamo', price: 28, badgeText: 'CAMO KID',
    backHeadline: 'DRIPPED OUT AT 97 MG/DL',
    desc: 'Matching Lil Drip’s signature pink camo hoodie energy with crowned street graffiti and bold 97 mg/dL meter tag.'
  },

  // ── 3. Teens (3 designs × 3 colors = 9 shirts) ────────────
  {
    designId: 'tn-01', cat: 'Teens', filterKey: 'teens', role: 'Teen', line: 'Teens Line',
    name: 'Lil Drip Camo Street Tee',
    fit: 'Skate / Street Fit', graphic: 'pinkcamo', price: 32, badgeText: 'LIL DRIP',
    backHeadline: 'LIL DRIP™ STREET CREW',
    desc: 'Skate-ready silhouette inspired directly by Lil Drip’s hot-pink street camo hoodie and glowing 97 mg/dL display.'
  },
  {
    designId: 'tn-02', cat: 'Teens', filterKey: 'teens', role: 'Teen', line: 'Teens Line',
    name: '97 mg/dL Oversized Bubble Tee',
    fit: 'Hype Oversized Fit', graphic: 'legend', price: 34, badgeText: '97 LEGEND',
    backHeadline: 'STEADY IN RANGE · 97 MG/DL',
    desc: 'Oversized hype fit featuring the bold glucometer shield, street crown halo, and arched back wordmark.'
  },
  {
    designId: 'tn-03', cat: 'Teens', filterKey: 'teens', role: 'Teen', line: 'Teens Line',
    name: 'Neon Alley Stencil Tag Tee',
    fit: 'Relaxed Street Fit', graphic: 'tag', price: 32, badgeText: 'NEON TAG',
    backHeadline: 'STREETS CERTIFIED · 97 MG/DL',
    desc: 'Raw night-alley stencil tag with triple slash marks, aerosol splatter mist, and relaxed skate drape.'
  },

  // ── 4. Siblings: 2 Brother + 2 Sister (4 designs × 3 colors = 12 shirts) ──
  {
    designId: 'sb-bro-01', cat: 'Siblings', filterKey: 'siblings', role: 'Brother', line: 'Siblings Line',
    name: 'Brother Squad — Day-One Protector Tee',
    fit: 'Youth–Adult Street Fit', graphic: 'drip', price: 30, badgeText: 'BROTHER',
    backHeadline: 'BROTHER SQUAD · ALWAYS ON WATCH',
    desc: 'Flagship drip tee with BROTHER sleeve insignia — repping brothers who spot lows before the alarm even beeps.'
  },
  {
    designId: 'sb-bro-02', cat: 'Siblings', filterKey: 'siblings', role: 'Brother', line: 'Siblings Line',
    name: 'Brother Squad — 97 Crew Volt Tag Tee',
    fit: 'Youth–Adult Street Fit', graphic: 'bolt', price: 30, badgeText: 'BRO 97',
    backHeadline: 'BROTHER SQUAD · 97 MG/DL CREW',
    desc: 'High-voltage graffiti burst celebrating the brother who keeps snacks stocked and has his warrior’s back.'
  },
  {
    designId: 'sb-sis-01', cat: 'Siblings', filterKey: 'siblings', role: 'Sister', line: 'Siblings Line',
    name: 'Sister Squad — Fierce Guardian Drip Tee',
    fit: 'Youth–Adult Street Fit', graphic: 'pinkcamo', price: 30, badgeText: 'SISTER',
    backHeadline: 'SISTER SQUAD · FIERCE AT 97',
    desc: 'Street-certified sister edition with Lil Drip camo shield energy and custom SISTER sleeve crest.'
  },
  {
    designId: 'sb-sis-02', cat: 'Siblings', filterKey: 'siblings', role: 'Sister', line: 'Siblings Line',
    name: 'Sister Squad — Electric Wave Crest Tee',
    fit: 'Youth–Adult Street Fit', graphic: 'cyan', price: 30, badgeText: 'SIS 97',
    backHeadline: 'SISTER SQUAD · RIDE OR DIE',
    desc: 'Electric aerosol throw-up print built for sisters who rep the Low Life Legends™ bloodline every single day.'
  },

  // ── 5. Grandparents: Grandma 1 + Grandpa 1 (2 designs × 3 colors = 6 shirts) ──
  {
    designId: 'gp-gma-01', cat: 'Grandparents', filterKey: 'grandparents', role: 'Grandma', line: 'Grandparents Line',
    name: 'OG Grandma — Heart of the Crew Tee',
    fit: 'Adult Classic Fit', graphic: 'drip', price: 32, badgeText: 'GRANDMA',
    backHeadline: 'OG GRANDMA · SPOILS AT 97 MG/DL',
    desc: 'Classic DIABETIC LIFE™ drip print with OG GRANDMA sleeve badge — because Grandma’s love keeps the crew steady.'
  },
  {
    designId: 'gp-gpa-01', cat: 'Grandparents', filterKey: 'grandparents', role: 'Grandpa', line: 'Grandparents Line',
    name: 'OG Grandpa — Day-One Legend Tee',
    fit: 'Adult Classic Fit', graphic: 'legend', price: 32, badgeText: 'GRANDPA',
    backHeadline: 'OG GRANDPA · DAY-ONE LEGEND',
    desc: 'Timeless 97 mg/dL legend shield print with bold OG GRANDPA sleeve and back markings.'
  },

  // ── 6. Family Together: 2 Matching Designs × Adult & Youth Sets (4 designs × 3 colors = 12 shirts) ──
  {
    designId: 'fm-01-ad', cat: 'Family Together', filterKey: 'family', role: 'Family Together', line: 'Family Together Line',
    name: 'Family Together — Bloodline Legends (Adult)',
    fit: 'Adult Heavyweight Fit', graphic: 'drip', price: 32, badgeText: 'FAMILY 97',
    backHeadline: 'BLOOD & INSULIN · FAMILY TOGETHER',
    desc: 'Adult matching anchor tee for walk days, family photos, and clinic victories — pairs directly with the Youth edition.'
  },
  {
    designId: 'fm-01-yt', cat: 'Family Together', filterKey: 'family', role: 'Family Together', line: 'Family Together Line',
    name: 'Family Together — Bloodline Legends (Youth/Teen)',
    fit: 'Youth–Teen Street Fit', graphic: 'drip', price: 28, badgeText: 'FAMILY 97',
    backHeadline: 'BLOOD & INSULIN · FAMILY TOGETHER',
    desc: 'Matching Youth & Teen edition of Bloodline Legends so kids and parents roll up in identical Low Life Legends™ drip.'
  },
  {
    designId: 'fm-02-ad', cat: 'Family Together', filterKey: 'family', role: 'Family Together', line: 'Family Together Line',
    name: 'Family Together — Same Fight, Same Drip (Adult)',
    fit: 'Adult Heavyweight Fit', graphic: 'bolt', price: 32, badgeText: 'TOGETHER',
    backHeadline: 'SAME FIGHT · SAME DRIP · 97 CREW',
    desc: 'Bold wildstyle group unity graphic in Adult heavyweight cut for the entire extended family squad.'
  },
  {
    designId: 'fm-02-yt', cat: 'Family Together', filterKey: 'family', role: 'Family Together', line: 'Family Together Line',
    name: 'Family Together — Same Fight, Same Drip (Youth/Teen)',
    fit: 'Youth–Teen Street Fit', graphic: 'bolt', price: 28, badgeText: 'TOGETHER',
    backHeadline: 'SAME FIGHT · SAME DRIP · 97 CREW',
    desc: 'Matching Youth & Teen cut of Same Fight, Same Drip — soft combed cotton made for active kids and teens.'
  },

  // ── 7. Husband & Boyfriend: 2 Husband + 2 Boyfriend (4 designs × 3 colors = 12 shirts) ──
  {
    designId: 'hb-hus-01', cat: 'Husband & Boyfriend', filterKey: 'husband-bf', role: 'Husband', line: 'Partners Line',
    name: 'Legendary Husband — Guardian 97 Crest Tee',
    fit: 'Adult Heavyweight Fit', graphic: 'legend', price: 34, badgeText: 'HUSBAND',
    backHeadline: 'LEGENDARY HUSBAND · GUARDIAN 97',
    desc: 'Heavyweight 230 GSM tee with the crowned 97 mg/dL shield and LEGENDARY HUSBAND sleeve & back markings.'
  },
  {
    designId: 'hb-hus-02', cat: 'Husband & Boyfriend', filterKey: 'husband-bf', role: 'Husband', line: 'Partners Line',
    name: 'Legendary Husband — Volt Drip Edition Tee',
    fit: 'Adult Heavyweight Fit', graphic: 'bolt', price: 34, badgeText: 'HUSBAND 97',
    backHeadline: 'LEGENDARY HUSBAND · BUILT STRONG',
    desc: 'High-impact graffiti burst honoring the husband standing rock-solid through every blood-sugar battle.'
  },
  {
    designId: 'hb-bf-01', cat: 'Husband & Boyfriend', filterKey: 'husband-bf', role: 'Boyfriend', line: 'Partners Line',
    name: 'Ride-or-Die Boyfriend — Street Drip Tee',
    fit: 'Teen–Adult Street Fit', graphic: 'drip', price: 32, badgeText: 'BOYFRIEND',
    backHeadline: 'RIDE-OR-DIE BOYFRIEND · 97 CREW',
    desc: 'Signature DIABETIC LIFE™ drip tee for the boyfriend who never misses a CGM beep or low-snack run.'
  },
  {
    designId: 'hb-bf-02', cat: 'Husband & Boyfriend', filterKey: 'husband-bf', role: 'Boyfriend', line: 'Partners Line',
    name: 'Ride-or-Die Boyfriend — Electric Wave Tee',
    fit: 'Teen–Adult Street Fit', graphic: 'cyan', price: 32, badgeText: 'BF 97',
    backHeadline: 'RIDE-OR-DIE BOYFRIEND™',
    desc: 'Electric street-wave graffiti throw-up built for the ultimate day-one supportive boyfriend.'
  },

  // ── 8. Wife & Girlfriend: 2 Wife + 2 Girlfriend (4 designs × 3 colors = 12 shirts) ──
  {
    designId: 'wg-wif-01', cat: 'Wife & Girlfriend', filterKey: 'wife-gf', role: 'Wife', line: 'Partners Line',
    name: 'Legendary Wife — Queen of 97 Crest Tee',
    fit: 'Adult Heavyweight Fit', graphic: 'legend', price: 34, badgeText: 'WIFE',
    backHeadline: 'LEGENDARY WIFE · QUEEN OF 97',
    desc: 'Crowned 97 mg/dL shield edition honoring the wife who keeps the whole house dialed in and fearless.'
  },
  {
    designId: 'wg-wif-02', cat: 'Wife & Girlfriend', filterKey: 'wife-gf', role: 'Wife', line: 'Partners Line',
    name: 'Legendary Wife — Pink Camo Crown Tee',
    fit: 'Adult Heavyweight Fit', graphic: 'pinkcamo', price: 34, badgeText: 'WIFE 97',
    backHeadline: 'LEGENDARY WIFE · STREET QUEEN',
    desc: 'Vibrant Lil Drip camo crown chest graphic with dedicated WIFE role sleeve insignia.'
  },
  {
    designId: 'wg-gf-01', cat: 'Wife & Girlfriend', filterKey: 'wife-gf', role: 'Girlfriend', line: 'Partners Line',
    name: 'Ride-or-Die Girlfriend — Street Drip Tee',
    fit: 'Teen–Adult Street Fit', graphic: 'drip', price: 32, badgeText: 'GIRLFRIEND',
    backHeadline: 'RIDE-OR-DIE GIRLFRIEND · 97 CREW',
    desc: 'Sleek liquid-drip streetwear tee for the ride-or-die girlfriend who knows every alert tone and juice-box stash.'
  },
  {
    designId: 'wg-gf-02', cat: 'Wife & Girlfriend', filterKey: 'wife-gf', role: 'Girlfriend', line: 'Partners Line',
    name: 'Ride-or-Die Girlfriend — Spray Heart Pop Tee',
    fit: 'Teen–Adult Street Fit', graphic: 'pinkcamo', price: 32, badgeText: 'GF 97',
    backHeadline: 'RIDE-OR-DIE GIRLFRIEND™',
    desc: 'Hot-pink & cyan spray-pop design with crowned GIRLFRIEND role badge and glowing 97 mg/dL emblem.'
  },

  // ── 9. Parents: Mom 1 + Dad 1 + Co-Parents 1 + Step-Parents 4 (7 designs × 3 colors = 21 shirts) ──
  {
    designId: 'pr-mom-01', cat: 'Parents', filterKey: 'parents', role: 'Mom', line: 'Parents Line',
    name: 'Warrior Mom — 3AM Glucose Checker Tee',
    fit: 'Adult Heavyweight Fit', graphic: 'drip', price: 32, badgeText: 'MOM',
    backHeadline: 'WARRIOR MOM · 3AM GLUCOSE CHECKER',
    desc: 'Dedicated to the 3 AM carb-counting, sensor-swapping Warrior Mom who never backs down.'
  },
  {
    designId: 'pr-dad-01', cat: 'Parents', filterKey: 'parents', role: 'Dad', line: 'Parents Line',
    name: 'Warrior Dad — Protector of 97 Tee',
    fit: 'Adult Heavyweight Fit', graphic: 'bolt', price: 32, badgeText: 'DAD',
    backHeadline: 'WARRIOR DAD · PROTECTOR OF 97',
    desc: 'Heavyweight 230 GSM aerosol burst tee for the Dad who wears his diabetic warrior’s fight proudly on his chest.'
  },
  {
    designId: 'pr-cop-01', cat: 'Parents', filterKey: 'parents', role: 'Co-Parents', line: 'Parents Line',
    name: 'Co-Parent Crew — Two Homes, One 97 Fight Tee',
    fit: 'Adult Heavyweight Fit', graphic: 'cyan', price: 32, badgeText: 'CO-PARENT',
    backHeadline: 'CO-PARENT CREW · TWO HOMES ONE FIGHT',
    desc: 'Created for unstoppable co-parents syncing Dexcom shares, carb ratios, and unconditional love across two roofs.'
  },
  {
    designId: 'pr-stm-01', cat: 'Parents', filterKey: 'parents', role: 'Stepmom', line: 'Parents Line',
    name: 'Bonus Legend Stepmom — Stepped Up Drip Tee',
    fit: 'Adult Heavyweight Fit', graphic: 'pinkcamo', price: 32, badgeText: 'STEPMOM',
    backHeadline: 'BONUS LEGEND STEPMOM · STEPPED UP',
    desc: 'Honoring the bonus mom who learned every basal rate, low sign, and sensor change out of pure love.'
  },
  {
    designId: 'pr-stm-02', cat: 'Parents', filterKey: 'parents', role: 'Stepmom', line: 'Parents Line',
    name: 'Bonus Legend Stepmom — 97 Heart Crest Tee',
    fit: 'Adult Heavyweight Fit', graphic: 'legend', price: 32, badgeText: 'STEPMOM 97',
    backHeadline: 'BONUS LEGEND STEPMOM · 97 GUARDIAN',
    desc: 'Crowned 97 mg/dL crest tee celebrating the Stepmom who shows up at every appointment and game day.'
  },
  {
    designId: 'pr-std-01', cat: 'Parents', filterKey: 'parents', role: 'Stepdad', line: 'Parents Line',
    name: 'Bonus Legend Stepdad — Stepped Up Drip Tee',
    fit: 'Adult Heavyweight Fit', graphic: 'drip', price: 32, badgeText: 'STEPDAD',
    backHeadline: 'BONUS LEGEND STEPDAD · STEPPED UP',
    desc: 'Because stepping up for a diabetic kid makes you a legend for life — bold DIABETIC LIFE™ drip on 230 GSM cotton.'
  },
  {
    designId: 'pr-std-02', cat: 'Parents', filterKey: 'parents', role: 'Stepdad', line: 'Parents Line',
    name: 'Bonus Legend Stepdad — 97 Shield Tag Tee',
    fit: 'Adult Heavyweight Fit', graphic: 'tag', price: 32, badgeText: 'STEPDAD 97',
    backHeadline: 'BONUS LEGEND STEPDAD · 97 PROTECTOR',
    desc: 'Raw street stencil tag edition with STEPDAD sleeve badge and 97 mg/dL back stamp.'
  },
];

// ── Expand 34 Designs × 3 Colorways = 102 Individual Catalog SKUs ──
const CATALOG = DESIGN_LINES.flatMap(design =>
  COLORWAY_OPTIONS.map(cw => ({
    id: `${design.designId}-${cw.slug}`,
    designId: design.designId,
    cat: design.cat,
    filterKey: design.filterKey,
    role: design.role,
    line: design.line,
    baseName: design.name,
    name: `${design.name} — ${cw.short}`,
    fit: design.fit,
    colorway: cw.id,
    colorwaySlug: cw.slug,
    colorwayShort: cw.short,
    graphic: design.graphic,
    price: design.price,
    baseHex: cw.baseHex,
    accentHex: cw.accentHex,
    badgeText: design.badgeText,
    backHeadline: design.backHeadline,
    desc: design.desc,
  }))
);

// ── Derived lookups ──
const CATALOG_BY_ID = Object.fromEntries(CATALOG.map(t => [t.id, t]));
const DESIGNS_BY_ID = Object.fromEntries(DESIGN_LINES.map(d => [d.designId, d]));

const IN_STOCK = new Set(CATALOG.map(t => t.id));

// Stock state (simple toggle; in production this syncs to a backend)
const STOCK = new Map();
IN_STOCK.forEach(id => STOCK.set(id, true));

const ROLES = [
  'Adult', 'Kid', 'Teen',
  'Brother', 'Sister',
  'Grandma', 'Grandpa',
  'Family Together',
  'Husband', 'Boyfriend',
  'Wife', 'Girlfriend',
  'Mom', 'Dad', 'Co-Parents', 'Stepmom', 'Stepdad',
];

const SIZES = [
  'Youth XS', 'Youth S', 'Youth M', 'Youth L', 'Youth XL',
  'Teen S', 'Teen M', 'Teen L', 'Teen XL',
  'Adult S', 'Adult M', 'Adult L', 'Adult XL', 'Adult 2XL', 'Adult 3XL', 'Adult 4XL'
];

const GRAPHIC_STYLES = [
  { id: 'drip',     label: 'OG Silver Drip',        color: '#B8BCC2', desc: 'Liquid chrome silver & volt yellow DIABETIC LIFE™ drip print' },
  { id: 'bolt',     label: 'Volt Yellow Burst',     color: '#FFE600', desc: '3D wildstyle graffiti letters with volt lightning & magenta shadow' },
  { id: 'pinkcamo', label: 'Lil Drip Pink Camo',    color: '#FF148A', desc: 'Hot-pink & black street camo pattern with crown & 97 mg/dL tag' },
  { id: 'cyan',     label: 'Electric Cyan Wave',    color: '#00D4FF', desc: 'Cyan spray-paint throw-up with aerosol splatter & street arrows' },
  { id: 'legend',   label: '97 mg/dL Legend Crest', color: '#FFE600', desc: 'Iconic Lil Drip mascot shield holding the 97 mg/dL glucose meter' },
  { id: 'tag',      label: 'Neon Stencil Tag',      color: '#00D4FF', desc: 'Raw street stencil tag with triple claw marks & aerosol mist' },
];

const BASE_COLORS = [
  { id: 'black',  name: 'Jet Black (OG Silver)',    hex: '#08090C', text: '#FFFFFF' },
  { id: 'petrol', name: 'Petrol Alley Blue (Cyan)', hex: '#0D3B52', text: '#FFFFFF' },
  { id: 'camo',   name: 'Pink Camo Ink (Pop)',      hex: '#1D0916', text: '#FFFFFF' },
  { id: 'alley',  name: 'Night Alley Navy',         hex: '#071E2B', text: '#FFFFFF' },
  { id: 'olive',  name: 'Storm Olive',              hex: '#2F3624', text: '#FFFFFF' },
  { id: 'white',  name: 'Crisp White',              hex: '#F5F1E6', text: '#08090C' },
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

// ── Category filter groups (exact 102-shirt client roster) ───
const FILTER_GROUPS = [
  { id: 'all',          label: 'All Shirts',          designs: DESIGN_LINES.length, count: CATALOG.length, formula: '34 designs × 3 colors' },
  { id: 'adults',       label: 'Adults',              designs: 3,  count: CATALOG.filter(t => t.filterKey === 'adults').length,       formula: '3 designs × 3 colors = 9' },
  { id: 'kids',         label: 'Kids',                designs: 3,  count: CATALOG.filter(t => t.filterKey === 'kids').length,         formula: '3 designs × 3 colors = 9' },
  { id: 'teens',        label: 'Teens',               designs: 3,  count: CATALOG.filter(t => t.filterKey === 'teens').length,        formula: '3 designs × 3 colors = 9' },
  { id: 'siblings',     label: 'Siblings',            designs: 4,  count: CATALOG.filter(t => t.filterKey === 'siblings').length,     formula: '2 Brother + 2 Sister × 3 = 12' },
  { id: 'grandparents', label: 'Grandparents',        designs: 2,  count: CATALOG.filter(t => t.filterKey === 'grandparents').length, formula: 'Grandma & Grandpa (1 ea) × 3 = 6' },
  { id: 'family',       label: 'Family Together',     designs: 4,  count: CATALOG.filter(t => t.filterKey === 'family').length,       formula: '2 Adult + 2 Youth sets × 3 = 12' },
  { id: 'husband-bf',   label: 'Husband & Boyfriend', designs: 4,  count: CATALOG.filter(t => t.filterKey === 'husband-bf').length,   formula: '2 Husband + 2 BF × 3 = 12' },
  { id: 'wife-gf',      label: 'Wife & Girlfriend',   designs: 4,  count: CATALOG.filter(t => t.filterKey === 'wife-gf').length,      formula: '2 Wife + 2 GF × 3 = 12' },
  { id: 'parents',      label: 'Parents',             designs: 7,  count: CATALOG.filter(t => t.filterKey === 'parents').length,      formula: 'Mom, Dad, Co-Parent + 4 Step × 3 = 21' },
];

// ── Curated Family Crew Bundle Presets ───────────────────────
const BUNDLE_PRESETS = [
  {
    id: 'whole-family-5',
    title: 'Whole Family Legends 5-Pack',
    badge: '25% OFF · Most Popular',
    desc: 'Kid Hero + Warrior Mom + Warrior Dad + Brother Squad + OG Grandma',
    items: [
      { id: 'kd-01-pinkcamo', size: 'Youth M' },
      { id: 'pr-mom-01-og',   size: 'Adult M' },
      { id: 'pr-dad-01-cyan', size: 'Adult L' },
      { id: 'sb-bro-01-og',   size: 'Teen M'  },
      { id: 'gp-gma-01-cyan', size: 'Adult M' },
    ]
  },
  {
    id: 'blended-coparent-5',
    title: 'Blended & Co-Parent Pride 5-Pack',
    badge: '25% OFF · New Roles Pack',
    desc: 'Lil Drip Kid + Warrior Mom + Co-Parent Crew + Bonus Stepmom + Bonus Stepdad',
    items: [
      { id: 'kd-02-cyan',     size: 'Youth M'  },
      { id: 'pr-mom-01-pinkcamo', size: 'Adult M' },
      { id: 'pr-cop-01-cyan', size: 'Adult L'  },
      { id: 'pr-stm-01-pinkcamo', size: 'Adult M' },
      { id: 'pr-std-01-og',   size: 'Adult XL' },
    ]
  },
  {
    id: 'family-together-4',
    title: 'Family Together Matching 4-Pack',
    badge: '15% OFF · Walk-Day Squad',
    desc: '2 Adult + 2 Youth matching Bloodline Legends & Same Fight tees',
    items: [
      { id: 'fm-01-ad-og',       size: 'Adult L' },
      { id: 'fm-01-yt-og',       size: 'Youth M' },
      { id: 'fm-02-ad-cyan',     size: 'Adult M' },
      { id: 'fm-02-yt-pinkcamo', size: 'Teen M'  },
    ]
  },
  {
    id: 'partners-crew-4',
    title: 'Ride-or-Die Partners 4-Pack',
    badge: '15% OFF · Couples Drop',
    desc: 'Legendary Husband + Legendary Wife + Ride-or-Die Boyfriend + Girlfriend',
    items: [
      { id: 'hb-hus-01-og',       size: 'Adult L' },
      { id: 'wg-wif-01-pinkcamo', size: 'Adult M' },
      { id: 'hb-bf-02-cyan',      size: 'Adult L' },
      { id: 'wg-gf-02-pinkcamo',  size: 'Adult S' },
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
    title: 'The 102-Shirt Crew Roll Call',
    body: 'Nobody fights diabetes alone. Every one of our 34 signature designs drops in 3 distinct colorways — covering Adults, Kids, Teens, Siblings, Grandparents, Family Together, Partners, Mom, Dad, Co-Parents & Step-Parents.'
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
    q: 'How are the 102 shirts organized across colorways?',
    a: 'Every one of our 34 signature designs comes in 3 official colorways: OG Black & Silver, Petrol Alley & Electric Cyan, and Lil Drip Pink Camo Pop. Switch colors right on any card or toggle "Show All 102" to browse every SKU side-by-side.'
  },
  {
    q: 'How does the Family Crew Bundle discount work?',
    a: 'Mix and match ANY 3 or more tees across Youth, Teen, and Adult sizes — including custom Spray Lab tees and multiple sizes of the same shirt — to unlock 15% OFF at 3+ tees and 25% OFF at 5+ tees automatically.'
  },
  {
    q: 'Why 97 mg/dL on Lil Drip’s glucose meter?',
    a: '97 mg/dL is that sweet-spot, steady-in-range number every diabetic warrior and parent celebrates after riding out a tough low or stubborn high.'
  },
];

// ── Back-in-stock alert log ──────────────────────────────────
const RESTOCK_LOG = [
  { id: 'tn-01-pinkcamo', at: '02:14', by: 'server' },
  { id: 'pr-cop-01-cyan', at: '08:02', by: 'stock' },
];

// Export to globalThis so both Browser and Node CI require() have full access
Object.assign(globalThis, {
  COLORWAY_OPTIONS,
  DESIGN_LINES,
  CATALOG,
  CATALOG_BY_ID,
  DESIGNS_BY_ID,
  IN_STOCK,
  STOCK,
  ROLES,
  SIZES,
  GRAPHIC_STYLES,
  BASE_COLORS,
  BRAND_ASSETS,
  FILTER_GROUPS,
  BUNDLE_PRESETS,
  STORY_STEPS,
  FAQ_ITEMS,
  RESTOCK_LOG,
});
