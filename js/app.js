/* ==========================================================================
   LOW LIFE LEGENDS™  •  Diabetic Dripwear — Storefront Engine
   app.js — Interactive 33-Tee Catalog, Spray Lab Studio, Bundle Builder & Cart
   ========================================================================== */

/* ── Helpers ─────────────────────────────────────────────── */
const $ = (sel, root = document) => (typeof document !== 'undefined' ? root.querySelector(sel) : null);
const $$ = (sel, root = document) => (typeof document !== 'undefined' ? Array.from(root.querySelectorAll(sel)) : []);
const el = (tag, attrs = {}, template = '') => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') n.className = v;
    else if (k === 'html') n.innerHTML = v;
    else if (k.startsWith('on') && typeof v === 'function') n.addEventListener(k.slice(2), v);
    else if (v !== null && v !== undefined && v !== false) n.setAttribute(k, v);
  }
  if (template) n.innerHTML = template;
  return n;
};

const escHtml = (str) => String(str ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

/* ── Palette Constants ───────────────────────────────────── */
const PALETTE = {
  ink: '#08090C',
  petrol: '#0D3B52',
  alley: '#071E2B',
  volt: '#FFE600',
  voltShadow: '#FFB800',
  magenta: '#FF148A',
  magentaDeep: '#A80055',
  cyan: '#00D4FF',
  cyanDeep: '#0088AA',
  copper: '#F2541B',
  camo: '#4E5637',
  plum: '#7A1248',
  silver: '#B8BCC2',
  silverDark: '#6E7480',
  white: '#FFFFFF',
  paper: '#F5F1E6',
};

/* ── Application State ───────────────────────────────────── */
const state = {
  cart: new Map(),          // key -> { id, qty, size, colorway, customMeta }
  selectedId: null,         // quick-view product id
  qvPreviewGraphic: null,   // quick-view graphic override
  qvPreviewView: 'front',   // quick-view front | back
  viewMode: 'front',        // global catalog view: front | back
  flippedCards: new Set(),  // per-card view flip overrides
  activeFilter: 'all',
  colorwayFilter: 'all',
  sortBy: 'featured',
  search: '',
  studioView: 'front',      // front | back | art
  promoCode: '',
  promoPct: 0,
  sound: true,
  brandImages: {
    'drip-logo': (typeof window !== 'undefined' && window.BRAND_ASSETS_DATA && window.BRAND_ASSETS_DATA['drip-logo']) || 'assets/logo/diabetic-life-drip-logo.png',
    'wordmark':  (typeof window !== 'undefined' && window.BRAND_ASSETS_DATA && window.BRAND_ASSETS_DATA['wordmark'])  || 'assets/logo/low-life-legends-arched.png',
    'mascot':    (typeof window !== 'undefined' && window.BRAND_ASSETS_DATA && window.BRAND_ASSETS_DATA['mascot'])    || 'assets/logo/lil-drip-mascot-crest.png',
  },
};

function defaultSizeForTee(tee) {
  if (!tee) return 'Adult L';
  if (tee.cat === 'Kids') return 'Youth M';
  if (tee.cat === 'Teenagers') return 'Teen L';
  return 'Adult L';
}

/* ── LocalStorage Persistence ────────────────────────────── */
function saveState() {
  if (typeof localStorage === 'undefined') return;
  try {
    const cartArr = Array.from(state.cart.entries());
    const customItems = [];
    for (const [, entry] of cartArr) {
      if (entry.customMeta) customItems.push(entry.customMeta);
    }
    localStorage.setItem('lll_dripwear_cart_v2', JSON.stringify({
      cart: cartArr,
      customItems,
      promoCode: state.promoCode,
      promoPct: state.promoPct,
      sound: state.sound,
    }));
  } catch (e) {}
}

function loadState() {
  if (typeof localStorage === 'undefined') return;
  try {
    const raw = localStorage.getItem('lll_dripwear_cart_v2');
    if (!raw) return;
    const data = JSON.parse(raw);
    if (Array.isArray(data.customItems)) {
      for (const c of data.customItems) {
        if (c && c.id) {
          CATALOG_BY_ID[c.id] = c;
          STOCK.set(c.id, true);
        }
      }
    }
    if (Array.isArray(data.cart)) {
      state.cart = new Map(data.cart.filter(([k, v]) => v && v.qty > 0 && CATALOG_BY_ID[v.id || k]));
    }
    if (typeof data.promoCode === 'string') state.promoCode = data.promoCode;
    if (typeof data.promoPct === 'number') state.promoPct = data.promoPct;
    if (typeof data.sound === 'boolean') state.sound = data.sound;
  } catch (e) {}
}

/* ── Cart Totals & Tiered Bundle Discounts ───────────────── */
function cartCount() {
  let n = 0;
  for (const item of state.cart.values()) n += item.qty;
  return n;
}

function cartSubtotal() {
  let s = 0;
  for (const [key, item] of state.cart.entries()) {
    const t = CATALOG_BY_ID[item.id || key];
    if (t) s += t.price * item.qty;
  }
  return s;
}

function getBundleTier(count) {
  if (count >= 5) return { min: 5, pct: 25, label: '5+ tees — 25% OFF Unlocked!' };
  if (count >= 3) return { min: 3, pct: 15, label: '3+ tees — 15% OFF Unlocked!' };
  return { min: 0, pct: 0, label: '0% (Add 3+ tees for 15% off)' };
}

function updateCartBadge() {
  const badge = $('#cart-badge');
  const count = cartCount();
  if (badge) badge.textContent = String(count);
  const drawerLabel = $('#drawer-count-label');
  if (drawerLabel) drawerLabel.textContent = `(${count} item${count !== 1 ? 's' : ''})`;
}

/* ── Web Audio Sound Engine ──────────────────────────────── */
let audioCtx = null;
function ensureAudio() {
  if (typeof window === 'undefined') return false;
  if (!audioCtx) {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return false;
      audioCtx = new Ctx();
    } catch (e) { return false; }
  }
  if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
  return true;
}

function playTone(freq, dur = 0.12, type = 'sine', vol = 0.2) {
  if (!state.sound) return;
  try {
    if (!ensureAudio()) return;
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(vol, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
    o.connect(g);
    g.connect(audioCtx.destination);
    o.start();
    o.stop(audioCtx.currentTime + dur);
  } catch (e) {}
}

const SND = {
  add:    () => { playTone(587.33, 0.08, 'triangle', 0.18); setTimeout(() => playTone(880, 0.12, 'sine', 0.2), 60); },
  remove: () => playTone(293.66, 0.16, 'sawtooth', 0.14),
  flip:   () => playTone(740, 0.06, 'sine', 0.12),
  cash:   () => { playTone(523.25, 0.08, 'sine', 0.2); setTimeout(() => playTone(659.25, 0.08, 'sine', 0.2), 80); setTimeout(() => playTone(1046.5, 0.18, 'triangle', 0.22), 160); },
};

/* ── Toast Notifications ─────────────────────────────────── */
function toast(msg, kind = 'info', icon = '✦') {
  if (typeof document === 'undefined') return;
  $$('.toast').forEach(old => old.remove());
  const t = el('div', { class: `toast ${kind}`, role: 'status' }, `${icon}  ${escHtml(msg)}`);
  document.body.appendChild(t);
  setTimeout(() => {
    t.style.transition = 'opacity .35s, transform .35s';
    t.style.opacity = '0';
    t.style.transform = 'translateY(12px)';
    setTimeout(() => t.remove(), 380);
  }, 2800);
}

/* ── Streetwear Graphic Vector Artwork Generator ─────────── */
function renderChestArtwork(graphic, isLightTee, tagText = '97 mg/dL', roleLabel = 'CREW') {
  const { ink, volt, magenta, cyan, silver, white } = PALETTE;
  const primaryText = isLightTee ? ink : silver;
  const outline = isLightTee ? ink : '#000000';
  const cleanTag = escHtml(tagText || '97 mg/dL');
  const cleanRole = escHtml((roleLabel || 'LEGEND').toUpperCase());

  if (graphic === 'drip') {
    return `
      <g transform="translate(85, 92)">
        <!-- Aerosol glow -->
        <ellipse cx="65" cy="54" rx="60" ry="44" fill="${cyan}" opacity="0.14"/>
        <ellipse cx="72" cy="64" rx="52" ry="36" fill="${magenta}" opacity="0.14"/>
        <!-- DIABETIC -->
        <text x="65" y="34" text-anchor="middle" font-family="'Arial Black', Impact, sans-serif" font-size="23" font-weight="900" letter-spacing="1.5" fill="${primaryText}" stroke="${outline}" stroke-width="4" paint-order="stroke">DIABETIC</text>
        <!-- Liquid Silver Drips -->
        <path d="M18 35 L18 51 Q18 55 21 55 Q24 55 24 51 L24 35 Z" fill="${primaryText}"/>
        <path d="M58 35 L58 56 Q58 60 61 60 Q64 60 64 56 L64 35 Z" fill="${primaryText}"/>
        <path d="M104 35 L104 52 Q104 56 107 56 Q110 56 110 52 L110 35 Z" fill="${primaryText}"/>
        <circle cx="61" cy="66" r="2.5" fill="${primaryText}"/>
        <!-- LiFE™ -->
        <text x="65" y="76" text-anchor="middle" font-family="'Arial Black', Impact, sans-serif" font-size="30" font-weight="900" letter-spacing="2" fill="${volt}" stroke="${magenta}" stroke-width="3.5" paint-order="stroke">LiFE™</text>
        <!-- Volt Drips -->
        <path d="M34 77 L34 96 Q34 100 37 100 Q40 100 40 96 L40 77 Z" fill="${volt}"/>
        <path d="M66 77 L66 104 Q66 108 69 108 Q72 108 72 104 L72 77 Z" fill="${volt}"/>
        <path d="M94 77 L94 93 Q94 97 97 97 Q100 97 100 93 L100 77 Z" fill="${volt}"/>
        <circle cx="69" cy="114" r="3" fill="${volt}"/>
        <!-- Role & Meter Pill -->
        <rect x="18" y="120" width="94" height="19" rx="5" fill="${ink}" stroke="${cyan}" stroke-width="1.5"/>
        <text x="65" y="133" text-anchor="middle" font-family="'Courier New', monospace" font-size="10.5" font-weight="900" fill="${volt}">${cleanTag}</text>
      </g>
    `;
  }

  if (graphic === 'bolt') {
    return `
      <g transform="translate(85, 90)">
        <!-- Graffiti Splatters -->
        <circle cx="20" cy="22" r="14" fill="${magenta}" opacity="0.28"/>
        <circle cx="110" cy="30" r="16" fill="${cyan}" opacity="0.25"/>
        <circle cx="14" cy="14" r="3.5" fill="${volt}"/>
        <circle cx="116" cy="18" r="3" fill="${magenta}"/>
        <!-- Lightning Bolt Behind -->
        <polygon points="72,4 44,54 66,54 52,106 94,46 70,46" fill="${cyan}" opacity="0.35"/>
        <!-- LOW LiFE -->
        <text x="65" y="34" text-anchor="middle" font-family="'Arial Black', Impact, sans-serif" font-size="24" font-weight="900" fill="${volt}" stroke="${ink}" stroke-width="4.5" paint-order="stroke">LOW LiFE</text>
        <!-- LEGENDS™ -->
        <text x="65" y="64" text-anchor="middle" font-family="'Arial Black', Impact, sans-serif" font-size="22" font-weight="900" fill="${magenta}" stroke="${ink}" stroke-width="4.5" paint-order="stroke">LEGENDS™</text>
        <!-- DIABETIC DRIPWEAR -->
        <rect x="10" y="76" width="110" height="22" rx="4" fill="${volt}" stroke="${ink}" stroke-width="2.5" transform="rotate(-2 65 87)"/>
        <text x="65" y="91" text-anchor="middle" font-family="'Arial Black', sans-serif" font-size="11.5" font-weight="900" letter-spacing="1" fill="${ink}" transform="rotate(-2 65 87)">${cleanRole} · ${cleanTag}</text>
        <!-- Drips -->
        <path d="M28 99 L28 116 Q28 120 31 120 Q34 120 34 116 L34 99 Z" fill="${magenta}"/>
        <path d="M98 97 L98 114 Q98 118 101 118 Q104 118 104 114 L104 97 Z" fill="${cyan}"/>
      </g>
    `;
  }

  if (graphic === 'pinkcamo') {
    return `
      <g transform="translate(85, 90)">
        <!-- Pink Camo Shield Box -->
        <rect x="8" y="8" width="114" height="114" rx="14" fill="#2A081C" stroke="${magenta}" stroke-width="3"/>
        <!-- Camo blobs -->
        <path d="M16 26 Q36 14 52 28 T88 24 Q108 30 102 48 Q84 56 62 44 T22 50 Z" fill="${magenta}" opacity="0.55"/>
        <path d="M18 74 Q42 62 68 76 T110 72 Q116 92 94 104 Q66 112 42 96 T18 92 Z" fill="#7A1248" opacity="0.75"/>
        <path d="M34 46 Q58 36 84 52 Q96 64 76 74 Q48 80 30 64 Z" fill="#08090C" opacity="0.65"/>
        <!-- Crown -->
        <path d="M45 32 L52 16 L65 26 L78 16 L85 32 Z" fill="${volt}" stroke="${ink}" stroke-width="2.5"/>
        <!-- LIL DRIP -->
        <text x="65" y="62" text-anchor="middle" font-family="'Arial Black', Impact, sans-serif" font-size="23" font-weight="900" fill="${white}" stroke="${ink}" stroke-width="4.5" paint-order="stroke">LIL DRIP™</text>
        <text x="65" y="84" text-anchor="middle" font-family="'Arial Black', sans-serif" font-size="14" font-weight="900" fill="${cyan}" stroke="${ink}" stroke-width="3" paint-order="stroke">PINK CAMO</text>
        <!-- Meter Readout -->
        <rect x="24" y="94" width="82" height="20" rx="6" fill="${ink}" stroke="${volt}" stroke-width="2"/>
        <text x="65" y="108" text-anchor="middle" font-family="'Courier New', monospace" font-size="11.5" font-weight="900" fill="${volt}">${cleanTag}</text>
      </g>
    `;
  }

  if (graphic === 'cyan') {
    return `
      <g transform="translate(85, 90)">
        <circle cx="65" cy="58" r="52" fill="${cyan}" opacity="0.15"/>
        <!-- Electric Wave / Spray Tag -->
        <path d="M14 42 Q40 18 65 36 T116 32" stroke="${cyan}" stroke-width="5" fill="none" stroke-linecap="round"/>
        <text x="65" y="54" text-anchor="middle" font-family="'Arial Black', Impact, sans-serif" font-size="23" font-weight="900" letter-spacing="1.5" fill="${cyan}" stroke="${ink}" stroke-width="4.5" paint-order="stroke">DIABETIC</text>
        <text x="65" y="84" text-anchor="middle" font-family="'Arial Black', Impact, sans-serif" font-size="25" font-weight="900" letter-spacing="2" fill="${volt}" stroke="${ink}" stroke-width="4.5" paint-order="stroke">DRIPWEAR</text>
        <!-- Cyan Drips -->
        <path d="M26 86 L26 106 Q26 110 29 110 Q32 110 32 106 L32 86 Z" fill="${cyan}"/>
        <path d="M64 86 L64 112 Q64 116 67 116 Q70 116 70 112 L70 86 Z" fill="${cyan}"/>
        <path d="M100 86 L100 103 Q100 107 103 107 Q106 107 106 103 L106 86 Z" fill="${magenta}"/>
        <rect x="22" y="118" width="86" height="18" rx="4" fill="${magenta}" stroke="${ink}" stroke-width="2"/>
        <text x="65" y="131" text-anchor="middle" font-family="'Arial Black', sans-serif" font-size="10" font-weight="900" fill="${white}">${cleanRole} · ${cleanTag}</text>
      </g>
    `;
  }

  if (graphic === 'legend') {
    return `
      <g transform="translate(85, 86)">
        <!-- Shield Crest -->
        <path d="M65 6 L118 26 L118 72 C118 104 94 124 65 134 C36 124 12 104 12 72 L12 26 Z" fill="#0D3B52" stroke="${volt}" stroke-width="3.5"/>
        <path d="M65 13 L111 31 L111 71 C111 98 90 116 65 125 C40 116 19 98 19 71 L19 31 Z" fill="none" stroke="${magenta}" stroke-width="1.5" stroke-dasharray="5 3"/>
        <!-- Crown -->
        <path d="M46 32 L53 18 L65 26 L77 18 L84 32 Z" fill="${volt}" stroke="${ink}" stroke-width="2"/>
        <!-- Glucose Meter Display -->
        <rect x="28" y="38" width="74" height="46" rx="8" fill="${ink}" stroke="${cyan}" stroke-width="2.5"/>
        <text x="65" y="64" text-anchor="middle" font-family="'Courier New', monospace" font-size="22" font-weight="900" fill="${volt}">97</text>
        <text x="65" y="77" text-anchor="middle" font-family="'Courier New', monospace" font-size="9.5" font-weight="700" fill="${cyan}">mg/dL LEGEND</text>
        <!-- Role Banner -->
        <rect x="20" y="92" width="90" height="20" rx="5" fill="${magenta}" stroke="${ink}" stroke-width="2"/>
        <text x="65" y="106" text-anchor="middle" font-family="'Arial Black', sans-serif" font-size="10.5" font-weight="900" fill="${white}">${cleanRole}</text>
      </g>
    `;
  }

  // 'tag' (Neon Stencil Tag)
  return `
    <g transform="translate(85, 90)">
      <rect x="8" y="10" width="114" height="110" rx="10" fill="${ink}" stroke="${cyan}" stroke-width="2.5" stroke-dasharray="8 4"/>
      <!-- Claw / Stencil Slash Marks -->
      <path d="M22 22 L42 104 M36 20 L56 104 M50 22 L70 104" stroke="${magenta}" stroke-width="4" opacity="0.55" stroke-linecap="round"/>
      <text x="65" y="48" text-anchor="middle" font-family="'Arial Black', Impact, sans-serif" font-size="22" font-weight="900" fill="${cyan}" stroke="${ink}" stroke-width="4" paint-order="stroke">LOW LiFE</text>
      <text x="65" y="76" text-anchor="middle" font-family="'Arial Black', Impact, sans-serif" font-size="21" font-weight="900" fill="${volt}" stroke="${ink}" stroke-width="4" paint-order="stroke">LEGENDS™</text>
      <text x="65" y="104" text-anchor="middle" font-family="'Courier New', monospace" font-size="12" font-weight="900" fill="${white}">${cleanTag} · ${cleanRole}</text>
    </g>
  `;
}

function renderBackArtwork(teeOrMeta, isLightTee) {
  const { ink, volt, magenta, cyan, silver, white } = PALETTE;
  const role = escHtml((teeOrMeta.role || 'LEGEND').toUpperCase());
  const headline = escHtml(teeOrMeta.backHeadline || `${role} EDITION · 97 MG/DL`);
  const tagText = escHtml(teeOrMeta.badgeText || '97 mg/dL');
  const archColor = teeOrMeta.colorway === 'OG Black & Silver' ? (isLightTee ? ink : silver) : volt;

  return `
    <g transform="translate(70, 74)">
      <!-- Upper Back Arched Wordmark -->
      <path id="back-arch-${escHtml(teeOrMeta.id || 'c')}" d="M 10,42 Q 80,6 150,42" fill="none"/>
      <text font-family="'Arial Black', Impact, sans-serif" font-size="16.5" font-weight="900" letter-spacing="1.5" fill="${archColor}" stroke="${ink}" stroke-width="3.5" paint-order="stroke">
        <textPath href="#back-arch-${escHtml(teeOrMeta.id || 'c')}" startOffset="50%" text-anchor="middle">LOW LiFE LEGENDS™</textPath>
      </text>
      <text x="80" y="46" text-anchor="middle" font-family="'Courier New', monospace" font-size="9" font-weight="900" letter-spacing="2" fill="${cyan}">DIABETIC DRIPWEAR</text>

      <!-- Big Center Back Number 97 -->
      <text x="80" y="112" text-anchor="middle" font-family="'Arial Black', Impact, sans-serif" font-size="64" font-weight="900" fill="${volt}" stroke="${magenta}" stroke-width="4" paint-order="stroke">97</text>
      <rect x="42" y="118" width="76" height="16" rx="4" fill="${ink}" stroke="${cyan}" stroke-width="1.5"/>
      <text x="80" y="129" text-anchor="middle" font-family="'Courier New', monospace" font-size="9.5" font-weight="900" fill="${white}">mg/dL CREW</text>

      <!-- Role Banner Across Lower Back -->
      <rect x="8" y="144" width="144" height="24" rx="5" fill="${magenta}" stroke="${ink}" stroke-width="2"/>
      <text x="80" y="160" text-anchor="middle" font-family="'Arial Black', sans-serif" font-size="11.5" font-weight="900" letter-spacing="1" fill="${white}">${role} EDITION</text>

      <text x="80" y="182" text-anchor="middle" font-family="'Courier New', monospace" font-size="7.5" font-weight="700" fill="${isLightTee ? ink : silver}">${headline.slice(0, 30)}</text>
      <!-- Paint Drips -->
      <circle cx="24" cy="82" r="3" fill="${cyan}"/>
      <circle cx="136" cy="88" r="3.5" fill="${magenta}"/>
      <circle cx="130" cy="74" r="2" fill="${volt}"/>
    </g>
  `;
}

/* ── Complete 230 GSM Streetwear T-Shirt Silhouette SVG ─── */
function renderShirtSVG(tee, isBack = false, customOverrides = null) {
  const baseHex = customOverrides?.baseHex || tee.baseHex || (tee.colorway === 'OG Black & Silver' ? '#08090C' : '#0D3B52');
  const isLightTee = baseHex.toUpperCase() === '#FFFFFF' || baseHex.toUpperCase() === '#F5F1E6';
  const strokeColor = isLightTee ? '#1A1D24' : 'rgba(255,255,255,0.24)';
  const collarFill = isLightTee ? '#E5E0D2' : '#050608';
  const graphic = customOverrides?.graphic || tee.graphic || 'drip';
  const roleLabel = customOverrides?.role || tee.role || 'Adult';
  const tagText = customOverrides?.tagText || tee.badgeText || '97 mg/dL';

  return `
    <svg viewBox="0 0 300 350" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${escHtml(tee.name)} ${isBack ? 'Back' : 'Front'} View">
      <defs>
        <linearGradient id="shirt-shade-${escHtml(tee.id || 'x')}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#FFFFFF" stop-opacity="${isLightTee ? '0.05' : '0.07'}"/>
          <stop offset="50%" stop-color="#000000" stop-opacity="0"/>
          <stop offset="100%" stop-color="#000000" stop-opacity="0.35"/>
        </linearGradient>
      </defs>

      <!-- Drop Shadow -->
      <ellipse cx="150" cy="336" rx="92" ry="8" fill="#000000" opacity="0.45"/>

      <!-- Heavyweight Boxy Drop-Shoulder Tee Body -->
      <path d="M 96,24
               Q 150,42 204,24
               L 252,44
               L 288,118
               L 242,142
               L 224,104
               L 224,322
               Q 150,328 76,322
               L 76,104
               L 58,142
               L 12,118
               L 48,44 Z"
            fill="${baseHex}"
            stroke="${strokeColor}"
            stroke-width="2.5"
            stroke-linejoin="round"/>

      <!-- Subtle 3D Fabric Shading Overlay -->
      <path d="M 96,24 Q 150,42 204,24 L 252,44 L 288,118 L 242,142 L 224,104 L 224,322 Q 150,328 76,322 L 76,104 L 58,142 L 12,118 L 48,44 Z"
            fill="url(#shirt-shade-${escHtml(tee.id || 'x')})"
            pointer-events="none"/>

      <!-- Drop-Shoulder Seam Lines -->
      <path d="M 76,104 L 56,48 M 224,104 L 244,48" stroke="${strokeColor}" stroke-width="1.2" stroke-dasharray="3 2" opacity="0.6"/>

      <!-- Crewneck Ribbed Collar -->
      ${isBack ? `
        <path d="M 96,24 Q 150,36 204,24 Q 150,44 96,24 Z" fill="${collarFill}" stroke="${strokeColor}" stroke-width="2"/>
      ` : `
        <path d="M 96,24 Q 150,46 204,24 Q 194,58 150,58 Q 106,58 96,24 Z" fill="${collarFill}" stroke="${strokeColor}" stroke-width="2"/>
        <!-- Woven Neck Tag -->
        <rect x="132" y="32" width="36" height="14" rx="2" fill="#08090C" stroke="#FFE600" stroke-width="1"/>
        <text x="150" y="41" text-anchor="middle" font-family="'Arial Black', sans-serif" font-size="6.5" fill="#FFE600">LLL™ 230G</text>
      `}

      <!-- Left Sleeve Lil Drip / Role Crest Badge -->
      <g transform="translate(242, 86) rotate(-24)">
        <rect x="0" y="0" width="30" height="22" rx="4" fill="#FF148A" stroke="#08090C" stroke-width="1.8"/>
        <text x="15" y="10" text-anchor="middle" font-family="'Arial Black', sans-serif" font-size="6" fill="#FFE600">97 mg/dL</text>
        <text x="15" y="18" text-anchor="middle" font-family="'Arial Black', sans-serif" font-size="5.5" fill="#FFFFFF">${escHtml(roleLabel.slice(0, 7).toUpperCase())}</text>
      </g>

      <!-- Main Front or Back Print -->
      ${isBack
        ? renderBackArtwork({ ...tee, role: roleLabel, badgeText: tagText }, isLightTee)
        : renderChestArtwork(graphic, isLightTee, tagText, roleLabel)
      }

      <!-- Woven Hem Authentic Serial Tag (Front Bottom Left) -->
      ${!isBack ? `
        <g transform="translate(86, 294)">
          <rect x="0" y="0" width="54" height="18" rx="2" fill="#08090C" stroke="#B8BCC2" stroke-width="1"/>
          <text x="27" y="8" text-anchor="middle" font-family="'Courier New', monospace" font-size="5.5" font-weight="700" fill="#FFE600">DIABETIC DRIPWEAR</text>
          <text x="27" y="15" text-anchor="middle" font-family="'Courier New', monospace" font-size="5" fill="#00D4FF">LIF DOMESTIC 001</text>
        </g>
      ` : ''}
    </svg>
  `;
}

/* ── Catalog Filtering, Sorting & Rendering ──────────────── */
function filteredCatalog() {
  let list = [...CATALOG];

  if (state.activeFilter !== 'all') {
    const mapCat = {
      adults: 'Adults',
      teens: 'Teenagers',
      kids: 'Kids',
      parents: 'Parents',
      grandparents: 'Grandparents',
      partners: 'Partners',
      crew: 'Crew',
    };
    const target = mapCat[state.activeFilter];
    if (target) list = list.filter(t => t.cat === target);
  }

  if (state.colorwayFilter !== 'all') {
    list = list.filter(t => t.colorway === state.colorwayFilter);
  }

  if (state.search.trim()) {
    const q = state.search.trim().toLowerCase();
    list = list.filter(t =>
      t.name.toLowerCase().includes(q) ||
      (t.role && t.role.toLowerCase().includes(q)) ||
      t.cat.toLowerCase().includes(q) ||
      t.fit.toLowerCase().includes(q) ||
      t.colorway.toLowerCase().includes(q) ||
      (t.desc && t.desc.toLowerCase().includes(q))
    );
  }

  if (state.sortBy === 'price-asc') list.sort((a, b) => a.price - b.price);
  else if (state.sortBy === 'price-desc') list.sort((a, b) => b.price - a.price);
  else if (state.sortBy === 'name-asc') list.sort((a, b) => a.name.localeCompare(b.name));

  return list;
}

function getQtyInCartForTee(id) {
  let total = 0;
  for (const [k, entry] of state.cart.entries()) {
    if (entry.id === id || k === id) total += entry.qty;
  }
  return total;
}

function renderCatalog() {
  const grid = $('#catalog-grid');
  if (!grid) return;

  const list = filteredCatalog();
  if (!list.length) {
    grid.innerHTML = `
      <div style="grid-column: 1 / -1; text-align:center; padding: 48px 20px; background: var(--ink-card); border-radius: 14px; border: 1px dashed rgba(255,255,255,.2);">
        <div style="font-size:2rem;margin-bottom:8px;">🔍</div>
        <h3 style="font-family:var(--font-display);color:var(--volt);">No Tees Match Your Filter</h3>
        <p style="color:rgba(255,255,255,.65);font-size:.9rem;margin-top:6px;">Try clearing your search or switching back to "All Tees (33)".</p>
        <button type="button" class="btn ghost" id="reset-catalog-filters" style="margin-top:14px;">Reset All Filters</button>
      </div>
    `;
    const resetBtn = $('#reset-catalog-filters');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        state.activeFilter = 'all';
        state.colorwayFilter = 'all';
        state.search = '';
        if ($('#search')) $('#search').value = '';
        if ($('#colorway-filter')) $('#colorway-filter').value = 'all';
        $$('#filt-tabs .filt-tab').forEach(b => b.classList.toggle('active', b.dataset.filter === 'all'));
        renderCatalog();
      });
    }
    updateCartBadge();
    return;
  }

  grid.innerHTML = list.map(tee => {
    const qtyInBag = getQtyInCartForTee(tee.id);
    const isFlipped = state.flippedCards.has(tee.id);
    const showBack = isFlipped ? (state.viewMode === 'front') : (state.viewMode === 'back');
    const defSize = defaultSizeForTee(tee);
    const isPop = tee.colorway === 'Graffiti Pop';

    return `
      <article class="card" data-id="${escHtml(tee.id)}">
        <div class="card-img" data-qv="${escHtml(tee.id)}" role="button" tabindex="0" aria-label="Quick view ${escHtml(tee.name)}">
          <div class="card-svg">
            ${renderShirtSVG(tee, showBack)}
          </div>
          <span class="tag-ribbon">${escHtml(tee.role || tee.cat)}</span>
          <span class="cw-badge ${isPop ? 'pop' : 'og'}">${isPop ? '✦ Graffiti Pop' : '● OG Silver'}</span>
          <span class="qv-hint">🔍 Quick View</span>
          <button type="button" class="back-view-toggle" data-flip="${escHtml(tee.id)}" aria-label="Flip shirt front or back">
            ${showBack ? '↻ Front View' : '↻ Back Print'}
          </button>
        </div>
        <div class="card-body">
          <div class="card-title-row">
            <h3 data-qv="${escHtml(tee.id)}">${escHtml(tee.name)}</h3>
            <div class="price">$${tee.price}</div>
          </div>
          <div class="fit">${escHtml(tee.fit)} · 230 GSM</div>
          <p class="desc-snippet">${escHtml(tee.desc || '')}</p>
          <div class="card-controls">
            <div class="card-size-row">
              <select class="card-size-select" data-size-for="${escHtml(tee.id)}" aria-label="Size for ${escHtml(tee.name)}">
                ${SIZES.map(s => `<option value="${escHtml(s)}" ${s === defSize ? 'selected' : ''}>${escHtml(s)}</option>`).join('')}
              </select>
              ${qtyInBag > 0 ? `<span class="in-bag-indicator">✓ ${qtyInBag} in Bag</span>` : ''}
            </div>
            <button type="button" class="add" data-add="${escHtml(tee.id)}" data-cw="${escHtml(tee.colorway)}">
              + Add to Drip Bag · $${tee.price}
            </button>
          </div>
        </div>
      </article>
    `;
  }).join('');

  // Bind flip buttons
  $$('[data-flip]', grid).forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = btn.dataset.flip;
      if (state.flippedCards.has(id)) state.flippedCards.delete(id);
      else state.flippedCards.add(id);
      SND.flip();
      renderCatalog();
    });
  });

  // Bind Quick View triggers
  $$('[data-qv]', grid).forEach(trigger => {
    trigger.addEventListener('click', (e) => {
      if (e.target.closest('[data-flip]')) return;
      openQuickView(trigger.dataset.qv);
    });
    trigger.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openQuickView(trigger.dataset.qv);
      }
    });
  });

  // Bind Add to Cart buttons
  $$('[data-add]', grid).forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = btn.dataset.add;
      const sizeSel = $(`select[data-size-for="${id}"]`, grid);
      const chosenSize = sizeSel ? sizeSel.value : defaultSizeForTee(CATALOG_BY_ID[id]);
      addToCart(id, btn.dataset.cw || 'OG Black & Silver', chosenSize);
    });
  });

  updateCartBadge();
}

/* ── Cart Operations ─────────────────────────────────────── */
function addToCart(id, colorway, size = null, qtyToAdd = 1, silent = false) {
  const tee = CATALOG_BY_ID[id];
  if (!tee) return;
  if (!STOCK.get(id)) {
    toast(`${tee.name} is currently out of stock.`, 'error', '✘');
    return;
  }
  const chosenSize = size || defaultSizeForTee(tee);
  const existing = state.cart.get(id) || {
    id,
    qty: 0,
    size: chosenSize,
    colorway: colorway || tee.colorway,
    customMeta: tee.isCustom ? tee : undefined,
  };
  existing.qty += qtyToAdd;
  existing.size = chosenSize;
  state.cart.set(id, existing);

  saveState();
  if (!silent) {
    SND.add();
    toast(`${tee.name} (${chosenSize}) added to Drip Bag!`, 'success', '✦');
  }
  renderCatalog();
  updateCartDrawer();
  updateBundle();
}

function removeFromCart(id, qty = 999) {
  const entry = state.cart.get(id);
  if (!entry) return;
  entry.qty -= qty;
  if (entry.qty <= 0) state.cart.delete(id);
  else state.cart.set(id, entry);

  saveState();
  SND.remove();
  toast('Updated Drip Bag.', 'info', '↺');
  renderCatalog();
  updateCartDrawer();
  updateBundle();
}

/* ── Cart Drawer (Drip Bag) ──────────────────────────────── */
function updateCartDrawer() {
  const body = $('#drawer-body');
  if (!body) return;
  body.innerHTML = '';

  if (!state.cart.size) {
    body.appendChild(el('div', { class: 'drawer-empty' }, `
      <div style="font-size:2.2rem;margin-bottom:10px;">🛍️</div>
      <div style="font-weight:800;color:var(--white);margin-bottom:6px;">Your Drip Bag is Empty</div>
      <div style="font-size:.82rem;">Add any 3+ tees to unlock <strong>15% OFF</strong> or 5+ tees for <strong>25% OFF</strong> automatically.</div>
    `));
  } else {
    for (const [id, entry] of state.cart.entries()) {
      const tee = CATALOG_BY_ID[entry.id || id];
      if (!tee) continue;
      const lineTotal = tee.price * entry.qty;
      const item = el('div', { class: 'drawer-item' }, `
        <div class="dimg">${renderShirtSVG(tee, false)}</div>
        <div class="dinfo">
          <div class="dname">${escHtml(tee.name)}</div>
          <div class="dattr">${escHtml(tee.colorway)} · $${tee.price} each · <strong style="color:var(--volt)">$${lineTotal}</strong></div>
          <div class="dctrl">
            <button type="button" data-cart-qty="${escHtml(id)}" data-delta="-1" aria-label="Decrease quantity">−</button>
            <span class="qty">${entry.qty}</span>
            <button type="button" data-cart-qty="${escHtml(id)}" data-delta="1" aria-label="Increase quantity">+</button>
            <select class="dsize-select" data-cart-size="${escHtml(id)}" aria-label="Change size">
              ${SIZES.map(s => `<option value="${escHtml(s)}" ${s === entry.size ? 'selected' : ''}>${escHtml(s)}</option>`).join('')}
            </select>
          </div>
        </div>
        <button type="button" class="das-remove" data-rm="${escHtml(id)}">✕</button>
      `);
      body.appendChild(item);
    }

    $$('[data-rm]', body).forEach(b => b.addEventListener('click', () => removeFromCart(b.dataset.rm, 999)));

    $$('[data-cart-qty]', body).forEach(b => b.addEventListener('click', () => {
      const id = b.dataset.cartQty;
      const delta = parseInt(b.dataset.delta, 10);
      const entry = state.cart.get(id);
      if (!entry) return;
      if (delta < 0 && entry.qty <= 1) {
        removeFromCart(id, 999);
        return;
      }
      entry.qty += delta;
      state.cart.set(id, entry);
      saveState();
      SND.add();
      renderCatalog();
      updateCartDrawer();
      updateBundle();
    }));

    $$('[data-cart-size]', body).forEach(sel => sel.addEventListener('change', () => {
      const id = sel.dataset.cartSize;
      const entry = state.cart.get(id);
      if (!entry) return;
      entry.size = sel.value;
      state.cart.set(id, entry);
      saveState();
      updateBundle();
      toast(`Updated size to ${sel.value}`, 'info', '📏');
    }));
  }

  const totalCount = cartCount();
  const subtotal = cartSubtotal();
  const tier = getBundleTier(totalCount);
  const bundleDiscount = Math.round(subtotal * (tier.pct / 100) * 100) / 100;
  const afterBundle = subtotal - bundleDiscount;
  const promoDiscount = state.promoPct > 0 ? Math.round(afterBundle * (state.promoPct / 100) * 100) / 100 : 0;
  const finalTotal = Math.max(0, afterBundle - promoDiscount);

  if ($('#drawer-total')) $('#drawer-total').textContent = `$${subtotal.toFixed(2)}`;
  if ($('#drawer-saved')) {
    $('#drawer-saved').textContent = bundleDiscount > 0
      ? `Crew Bundle (${tier.pct}% OFF ${totalCount} tees): −$${bundleDiscount.toFixed(2)}`
      : (totalCount > 0 ? `Add ${3 - totalCount} more tee${3 - totalCount !== 1 ? 's' : ''} for 15% OFF!` : '');
  }
  if ($('#drawer-promo-saved')) {
    $('#drawer-promo-saved').textContent = promoDiscount > 0
      ? `Promo ${state.promoCode} (${state.promoPct}% OFF): −$${promoDiscount.toFixed(2)}`
      : '';
  }
  if ($('#drawer-final')) $('#drawer-final').textContent = `$${finalTotal.toFixed(2)}`;
  updateCartBadge();
}

/* ── Bundle Builder ──────────────────────────────────────── */
function initBundlePresets() {
  const presetGrid = $('#preset-grid');
  if (!presetGrid) return;

  presetGrid.innerHTML = BUNDLE_PRESETS.map(p => {
    const rawTotal = p.items.reduce((acc, it) => acc + (CATALOG_BY_ID[it.id]?.price || 32), 0);
    const pct = p.items.length >= 5 ? 25 : 15;
    const discounted = (rawTotal * (1 - pct / 100)).toFixed(2);
    return `
      <div class="preset-card">
        <span class="preset-badge">${escHtml(p.badge)}</span>
        <h3>${escHtml(p.title)}</h3>
        <p>${escHtml(p.desc)}</p>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px;">
          <div>
            <span style="text-decoration:line-through;color:rgba(255,255,255,.45);font-size:.8rem;">$${rawTotal}</span>
            <strong style="color:var(--volt);font-size:1.1rem;margin-left:6px;">$${discounted}</strong>
          </div>
          <button type="button" class="btn primary" data-load-preset="${escHtml(p.id)}" style="padding:7px 14px;font-size:.75rem;">
            Load ${p.items.length}-Pack
          </button>
        </div>
      </div>
    `;
  }).join('');

  $$('[data-load-preset]', presetGrid).forEach(btn => {
    btn.addEventListener('click', () => {
      const preset = BUNDLE_PRESETS.find(x => x.id === btn.dataset.loadPreset);
      if (!preset) return;
      for (const item of preset.items) {
        const tee = CATALOG_BY_ID[item.id];
        if (tee) addToCart(tee.id, tee.colorway, item.size, 1, true);
      }
      SND.cash();
      toast(`Loaded "${preset.title}" (${preset.items.length} tees) with ${preset.items.length >= 5 ? '25%' : '15%'} OFF!`, 'success', '🔥');
    });
  });

  // Populate quick-add dropdowns inside Bundle Builder
  const teeSelect = $('#bundle-picker-tee');
  const sizeSelect = $('#bundle-picker-size');
  if (teeSelect) {
    teeSelect.innerHTML = CATALOG.map(t =>
      `<option value="${escHtml(t.id)}">${escHtml(t.name)} (${escHtml(t.role || t.cat)}) — $${t.price}</option>`
    ).join('');
  }
  if (sizeSelect) {
    sizeSelect.innerHTML = SIZES.map(s =>
      `<option value="${escHtml(s)}" ${s === 'Adult L' ? 'selected' : ''}>${escHtml(s)}</option>`
    ).join('');
  }
  const addBtn = $('#bundle-picker-add');
  if (addBtn && teeSelect && sizeSelect) {
    addBtn.addEventListener('click', () => {
      const tee = CATALOG_BY_ID[teeSelect.value];
      if (tee) addToCart(tee.id, tee.colorway, sizeSelect.value, 1);
    });
  }
}

function updateBundle() {
  const list = $('#bundle-list');
  if (!list) return;
  list.innerHTML = '';

  let count = 0;
  let subtotal = 0;

  if (!state.cart.size) {
    list.innerHTML = `
      <div style="text-align:center;padding:28px 14px;color:rgba(255,255,255,.55);font-size:.86rem;border:1px dashed rgba(255,255,255,.15);border-radius:10px;">
        Your Crew Pack has 0 tees right now. Click any <strong>Load Pack</strong> preset above or add tees from the catalog!
      </div>
    `;
  } else {
    for (const [id, entry] of state.cart.entries()) {
      const tee = CATALOG_BY_ID[entry.id || id];
      if (!tee) continue;
      count += entry.qty;
      subtotal += tee.price * entry.qty;

      const item = el('div', { class: 'bundle-item' }, `
        <div class="bi-thumb">${renderShirtSVG(tee, false)}</div>
        <div class="bi-info">
          <div class="bi-name">${escHtml(tee.name)}</div>
          <div class="bi-attr">${escHtml(tee.colorway)} · Size: <strong>${escHtml(entry.size)}</strong> · $${tee.price}/ea</div>
        </div>
        <div class="bi-qty">
          <button type="button" data-bundle-id="${escHtml(id)}" data-bundle-delta="-1" aria-label="Remove one">−</button>
          <span class="qty-val">${entry.qty}</span>
          <button type="button" data-bundle-id="${escHtml(id)}" data-bundle-delta="1" aria-label="Add one">+</button>
        </div>
      `);
      list.appendChild(item);
    }

    $$('[data-bundle-id]', list).forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.bundleId;
        const delta = parseInt(btn.dataset.bundleDelta, 10);
        const entry = state.cart.get(id);
        if (!entry) return;
        if (delta < 0 && entry.qty <= 1) {
          removeFromCart(id, 999);
          return;
        }
        entry.qty += delta;
        state.cart.set(id, entry);
        saveState();
        SND.add();
        renderCatalog();
        updateCartDrawer();
        updateBundle();
      });
    });
  }

  const tier = getBundleTier(count);
  const discount = Math.round(subtotal * (tier.pct / 100) * 100) / 100;
  const finalTotal = subtotal - discount;

  if ($('#bundle-count')) $('#bundle-count').textContent = `${count} tee${count !== 1 ? 's' : ''}`;
  if ($('#bundle-tier')) $('#bundle-tier').textContent = tier.label;
  if ($('#bundle-tier-badge')) {
    $('#bundle-tier-badge').textContent = count >= 5
      ? '🔥 MAX TIER: 25% OFF ACTIVE!'
      : count >= 3
        ? `✦ 15% OFF ACTIVE! Add ${5 - count} more for 25% OFF`
        : `Add ${Math.max(1, 3 - count)} more tee${3 - count !== 1 ? 's' : ''} to unlock 15% OFF`;
  }
  if ($('#bundle-savings')) $('#bundle-savings').textContent = discount > 0 ? `−$${discount.toFixed(2)}` : '$0.00';
  if ($('#bundle-total')) $('#bundle-total').textContent = `$${finalTotal.toFixed(2)}`;

  const meter = $('#bundle-meter');
  if (meter) {
    const progressPct = Math.min(100, Math.round((count / 5) * 100));
    meter.style.width = `${progressPct}%`;
  }
  const meterLabel = $('#bundle-meter-label');
  if (meterLabel) {
    meterLabel.textContent = count >= 5
      ? 'Maximum 25% Crew Bundle Discount Unlocked!'
      : count >= 3
        ? `15% Discount Active — ${5 - count} tee${5 - count !== 1 ? 's' : ''} away from 25% OFF!`
        : `${count}/3 tees toward 15% OFF (${count}/5 toward 25% OFF)`;
  }
}

/* ── Quick View Modal ────────────────────────────────────── */
function openQuickView(id) {
  const tee = CATALOG_BY_ID[id];
  if (!tee) return;
  state.selectedId = id;
  state.qvPreviewGraphic = tee.graphic;
  state.qvPreviewView = 'front';

  renderQuickViewContent();
  const modal = $('#quickview');
  if (modal) modal.classList.add('open');
}

function renderQuickViewContent() {
  const id = state.selectedId;
  const tee = CATALOG_BY_ID[id];
  if (!tee) return;

  const previewTee = { ...tee, graphic: state.qvPreviewGraphic || tee.graphic };
  const mainBox = $('#qv-main');
  if (mainBox) {
    mainBox.innerHTML = renderShirtSVG(previewTee, state.qvPreviewView === 'back');
  }

  if ($('#qv-name')) $('#qv-name').textContent = tee.name;
  if ($('#qv-role')) $('#qv-role').textContent = tee.role || tee.cat;
  if ($('#qv-fit')) $('#qv-fit').textContent = tee.fit;
  if ($('#qv-price')) $('#qv-price').textContent = `$${tee.price}`;
  if ($('#qv-desc')) $('#qv-desc').textContent = tee.desc || '230 GSM heavyweight combed cotton streetwear tee.';

  const sizeSel = $('#qv-size-select');
  if (sizeSel) {
    const currentSize = state.cart.get(id)?.size || defaultSizeForTee(tee);
    sizeSel.innerHTML = SIZES.map(s => `<option value="${escHtml(s)}" ${s === currentSize ? 'selected' : ''}>${escHtml(s)}</option>`).join('');
  }

  // Front/Back + Graphic style thumbs
  const thumbs = $('#qv-thumbs');
  if (thumbs) {
    thumbs.innerHTML = `
      <button type="button" class="qv-thumb-btn ${state.qvPreviewView === 'front' ? 'active' : ''}" data-qv-view="front">Front Print</button>
      <button type="button" class="qv-thumb-btn ${state.qvPreviewView === 'back' ? 'active' : ''}" data-qv-view="back">Back Print</button>
    `;
    $$('[data-qv-view]', thumbs).forEach(b => b.addEventListener('click', () => {
      state.qvPreviewView = b.dataset.qvView;
      SND.flip();
      renderQuickViewContent();
    }));
  }

  const graphicList = $('#qv-graphic-list');
  if (graphicList) {
    graphicList.innerHTML = GRAPHIC_STYLES.map(g => `
      <label class="attr">
        <input type="radio" name="qv-graphic" value="${escHtml(g.id)}" ${g.id === (state.qvPreviewGraphic || tee.graphic) ? 'checked' : ''}>
        <strong>${escHtml(g.label)}</strong> <span class="sub">— ${escHtml(g.desc)}</span>
      </label>
    `).join('');
    $$('input[name="qv-graphic"]', graphicList).forEach(r => r.addEventListener('change', () => {
      state.qvPreviewGraphic = r.value;
      renderQuickViewContent();
    }));
  }

  const cwList = $('#qv-colorway-list');
  if (cwList) {
    // Check if there is a twin tee with same role & opposite colorway
    const twin = CATALOG.find(t => t.role === tee.role && t.id !== tee.id);
    cwList.innerHTML = COLORWAY_OPTIONS.map(c => `
      <label class="attr">
        <input type="radio" name="qv-colorway" value="${escHtml(c.id)}" ${c.id === tee.colorway ? 'checked' : ''}>
        <strong>${escHtml(c.label)}</strong> <span class="sub">— ${escHtml(c.desc)}</span>
      </label>
    `).join('');
    $$('input[name="qv-colorway"]', cwList).forEach(r => r.addEventListener('change', () => {
      if (r.value !== tee.colorway && twin) {
        openQuickView(twin.id);
      }
    }));
  }

  const rmBtn = $('#qv-remove');
  if (rmBtn) rmBtn.style.display = state.cart.has(id) ? 'inline-flex' : 'none';
}

function closeQuickView() {
  const modal = $('#quickview');
  if (modal) modal.classList.remove('open');
  state.selectedId = null;
}

/* ── Spray Lab Customizer Studio ─────────────────────────── */
function getStudioConfig() {
  const checkedBase = $('input[name="base"]:checked');
  const checkedStyle = $('input[name="style"]:checked');
  const baseObj = BASE_COLORS.find(b => b.id === (checkedBase ? checkedBase.value : 'black')) || BASE_COLORS[0];
  const styleObj = GRAPHIC_STYLES.find(g => g.id === (checkedStyle ? checkedStyle.value : 'drip')) || GRAPHIC_STYLES[0];
  const role = $('#customizer-role') ? $('#customizer-role').value : 'Adult';
  const size = $('#customizer-size') ? $('#customizer-size').value : 'Adult L';
  const tagText = ($('#customizer-tag-text') ? $('#customizer-tag-text').value.trim() : '') || '97 mg/dL';
  return { baseObj, styleObj, role, size, tagText };
}

function applyCustomizer() {
  const { baseObj, styleObj, role, size, tagText } = getStudioConfig();

  // Sync active classes on swatch pills
  $$('#customizer-tabs .swatch').forEach(lbl => {
    const inp = lbl.querySelector('input');
    lbl.classList.toggle('active', Boolean(inp && inp.checked));
  });
  $$('#customizer-styles .swatch').forEach(lbl => {
    const inp = lbl.querySelector('input');
    lbl.classList.toggle('active', Boolean(inp && inp.checked));
  });

  if ($('#base-swatch')) $('#base-swatch').style.background = baseObj.hex;
  if ($('#base-name')) $('#base-name').textContent = baseObj.name;
  if ($('#ctrl-base-label')) $('#ctrl-base-label').textContent = baseObj.name;
  if ($('#ctrl-style-label')) $('#ctrl-style-label').textContent = styleObj.label;
  if ($('#size-label')) $('#size-label').textContent = size;
  if ($('#role-badge')) $('#role-badge').textContent = role;

  const graphicContainer = $('#shirt-graphic');
  if (!graphicContainer) return;

  if (state.studioView === 'art') {
    // Show high-res brand artwork corresponding to selected style
    const artKey = styleObj.id === 'legend' || styleObj.id === 'pinkcamo'
      ? 'mascot'
      : styleObj.id === 'bolt' || styleObj.id === 'tag'
        ? 'wordmark'
        : 'drip-logo';
    const src = state.brandImages[artKey];
    graphicContainer.innerHTML = `
      <div style="width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:12px;">
        <img src="${escHtml(src)}" alt="${escHtml(styleObj.label)}" style="max-width:100%;max-height:280px;object-fit:contain;border-radius:10px;border:1px solid rgba(255,255,255,.2);">
        <span style="font-size:.72rem;color:var(--volt);margin-top:8px;font-weight:800;">Official Hi-Res Print Artwork (${escHtml(role)} · ${escHtml(tagText)})</span>
      </div>
    `;
    return;
  }

  const customTee = {
    id: 'studio-preview',
    name: `Custom ${styleObj.label} (${role})`,
    role,
    colorway: styleObj.id === 'drip' ? 'OG Black & Silver' : 'Graffiti Pop',
    graphic: styleObj.id,
    baseHex: baseObj.hex,
    badgeText: tagText,
    backHeadline: `${role.toUpperCase()} · ${tagText.toUpperCase()}`,
  };

  graphicContainer.innerHTML = renderShirtSVG(
    customTee,
    state.studioView === 'back',
    { baseHex: baseObj.hex, graphic: styleObj.id, role, tagText }
  );
}

function addCustomStudioTeeToCart() {
  const { baseObj, styleObj, role, size, tagText } = getStudioConfig();
  const customId = `custom-${baseObj.id}-${styleObj.id}-${role.toLowerCase().replace(/\s+/g, '')}-${tagText.toLowerCase().replace(/[^a-z0-9]/g, '')}`;
  const customTee = {
    id: customId,
    isCustom: true,
    cat: 'Crew',
    role,
    line: 'Spray Lab Custom',
    name: `Spray Lab: ${styleObj.label} (${role})`,
    fit: 'Custom 230 GSM Street Fit',
    colorway: `${baseObj.name} · ${ tagText }`,
    graphic: styleObj.id,
    baseHex: baseObj.hex,
    badgeText: tagText,
    backHeadline: `${role.toUpperCase()} · ${tagText.toUpperCase()}`,
    price: 36,
    desc: `Custom Spray Lab Tee — ${baseObj.name} base, ${styleObj.label} print, ${role} sleeve badge, custom "${tagText}" meter tag.`,
  };
  CATALOG_BY_ID[customId] = customTee;
  STOCK.set(customId, true);
  addToCart(customId, customTee.colorway, size, 1);
}

/* ── Brand Asset Uploader & Vault ────────────────────────── */
function applyBrandImagesToDOM() {
  if ($('#vault-img-drip-logo')) $('#vault-img-drip-logo').src = state.brandImages['drip-logo'];
  if ($('#vault-img-wordmark')) $('#vault-img-wordmark').src = state.brandImages['wordmark'];
  if ($('#vault-img-mascot')) $('#vault-img-mascot').src = state.brandImages['mascot'];
  if ($('#hero-mascot-img')) $('#hero-mascot-img').src = state.brandImages['mascot'];
}

function loadAssetFiles(files, targetSlot = null) {
  const ids = ['drip-logo', 'wordmark', 'mascot'];
  Array.from(files).forEach((file, idx) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const slot = targetSlot || ids[idx % ids.length];
      state.brandImages[slot] = e.target.result;
      applyBrandImagesToDOM();
      applyCustomizer();
      SND.add();
      toast(`Loaded custom brand artwork into ${slot}: ${file.name}`, 'success', '🎨');
    };
    reader.readAsDataURL(file);
  });
}

function initHeroUpload() {
  const zone = $('#hero-upload') || $('#hero-upload-zone');
  const input = $('#hero-upload-input');
  if (!zone || !input) return;

  let pendingSlot = null;

  zone.addEventListener('click', () => {
    pendingSlot = null;
    input.click();
  });
  zone.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      pendingSlot = null;
      input.click();
    }
  });

  input.addEventListener('change', (e) => {
    if (e.target.files && e.target.files.length) {
      loadAssetFiles(e.target.files, pendingSlot);
      input.value = '';
    }
  });

  // Vault "Swap Image" buttons
  $$('[data-upload-slot]').forEach(btn => {
    btn.addEventListener('click', () => {
      pendingSlot = btn.dataset.uploadSlot;
      input.click();
    });
  });

  // Vault "Try in Spray Lab" buttons
  $$('[data-try-art]').forEach(btn => {
    btn.addEventListener('click', () => {
      const styleId = btn.dataset.tryArt;
      const radio = $(`input[name="style"][value="${styleId}"]`);
      if (radio) radio.checked = true;
      state.studioView = 'front';
      $$('#studio-view-toggle .view-btn').forEach(b => b.classList.toggle('active', b.dataset.studioView === 'front'));
      applyCustomizer();
      const lab = $('#spray-lab');
      if (lab) lab.scrollIntoView({ behavior: 'smooth' });
      toast('Loaded graphic into Spray Lab Studio!', 'info', '✦');
    });
  });

  // Drag & drop support on hero
  const heroSection = $('#top');
  if (heroSection) {
    heroSection.addEventListener('dragover', (e) => {
      e.preventDefault();
      zone.classList.add('active');
    });
    heroSection.addEventListener('dragleave', () => zone.classList.remove('active'));
    heroSection.addEventListener('drop', (e) => {
      e.preventDefault();
      zone.classList.remove('active');
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) {
        loadAssetFiles(e.dataTransfer.files, null);
      }
    });
  }
}

/* ── Size Guide Modal ────────────────────────────────────── */
function openSizeGuide(cat = 'adults') {
  const guide = $('#size-guide');
  const chart = $('#sg-chart');
  if (!guide || !chart) return;

  $$('.sg-nav button', guide).forEach(b => b.classList.toggle('active', b.dataset.cat === cat));
  if ($('#sg-cat')) {
    $('#sg-cat').textContent = cat === 'kids' ? 'Kids & Youth' : cat === 'teens' ? 'Teenagers' : 'Adults';
  }

  if (cat === 'kids') {
    chart.innerHTML = `
      <table>
        <thead><tr><th>Size</th><th>Chest</th><th>Length</th><th>Sleeve</th><th>Recommended Age</th></tr></thead>
        <tbody>
          <tr><td><strong>Youth XS</strong></td><td>26"</td><td>19"</td><td>6.5"</td><td>Ages 4–5</td></tr>
          <tr><td><strong>Youth S</strong></td><td>28"</td><td>20.5"</td><td>7"</td><td>Ages 6–7</td></tr>
          <tr><td><strong>Youth M</strong></td><td>30"</td><td>22"</td><td>7.5"</td><td>Ages 8–9</td></tr>
          <tr><td><strong>Youth L</strong></td><td>32"</td><td>23.5"</td><td>8"</td><td>Ages 10–11</td></tr>
          <tr><td><strong>Youth XL</strong></td><td>34"</td><td>25"</td><td>8.5"</td><td>Ages 12–13</td></tr>
        </tbody>
      </table>`;
  } else if (cat === 'teens') {
    chart.innerHTML = `
      <table>
        <thead><tr><th>Size</th><th>Chest</th><th>Length</th><th>Sleeve</th><th>Fit Profile</th></tr></thead>
        <tbody>
          <tr><td><strong>Teen S</strong></td><td>34"</td><td>25.5"</td><td>8"</td><td>Relaxed Skate Fit</td></tr>
          <tr><td><strong>Teen M</strong></td><td>36"</td><td>26.5"</td><td>8.25"</td><td>Relaxed Skate Fit</td></tr>
          <tr><td><strong>Teen L</strong></td><td>38"</td><td>27.5"</td><td>8.5"</td><td>Boxy Street Fit</td></tr>
          <tr><td><strong>Teen XL</strong></td><td>40"</td><td>28.5"</td><td>8.75"</td><td>Oversized Hype Fit</td></tr>
        </tbody>
      </table>`;
  } else {
    chart.innerHTML = `
      <table>
        <thead><tr><th>Size</th><th>Chest</th><th>Waist</th><th>Length</th><th>Sleeve</th></tr></thead>
        <tbody>
          <tr><td><strong>Adult S</strong></td><td>38"</td><td>36"</td><td>27.5"</td><td>8.5"</td></tr>
          <tr><td><strong>Adult M</strong></td><td>41"</td><td>39"</td><td>28.5"</td><td>9"</td></tr>
          <tr><td><strong>Adult L</strong></td><td>44"</td><td>42"</td><td>29.5"</td><td>9.5"</td></tr>
          <tr><td><strong>Adult XL</strong></td><td>48"</td><td>46"</td><td>30.5"</td><td>10"</td></tr>
          <tr><td><strong>Adult 2XL</strong></td><td>52"</td><td>50"</td><td>31.5"</td><td>10.5"</td></tr>
          <tr><td><strong>Adult 3XL</strong></td><td>56"</td><td>54"</td><td>32.5"</td><td>11"</td></tr>
          <tr><td><strong>Adult 4XL</strong></td><td>60"</td><td>58"</td><td>33"</td><td>11.5"</td></tr>
        </tbody>
      </table>`;
  }
  guide.classList.add('open');
}

/* ── Cart Drawer & Checkout Modal ────────────────────────── */
function openCart() {
  if ($('#drawer')) $('#drawer').classList.add('open');
  if ($('#drawer-overlay')) $('#drawer-overlay').classList.add('open');
}
function closeCart() {
  if ($('#drawer')) $('#drawer').classList.remove('open');
  if ($('#drawer-overlay')) $('#drawer-overlay').classList.remove('open');
}

function openCheckoutModal() {
  if (!state.cart.size) {
    toast('Your Drip Bag is empty — add a tee first!', 'error', '✘');
    return;
  }
  closeCart();
  const modal = $('#checkout-modal');
  const panel = $('#checkout-panel');
  if (!modal || !panel) return;

  const totalCount = cartCount();
  const subtotal = cartSubtotal();
  const tier = getBundleTier(totalCount);
  const bundleDiscount = Math.round(subtotal * (tier.pct / 100) * 100) / 100;
  const afterBundle = subtotal - bundleDiscount;
  const promoDiscount = state.promoPct > 0 ? Math.round(afterBundle * (state.promoPct / 100) * 100) / 100 : 0;
  const finalTotal = Math.max(0, afterBundle - promoDiscount);
  const serial = `LIF-DOMESTIC-001-${Math.floor(1000 + Math.random() * 9000)}`;

  panel.innerHTML = `
    <button type="button" class="sg-close" id="checkout-close">✕</button>
    <h2 style="font-family:var(--font-display);color:var(--volt);font-size:1.4rem;">✦ Low Life Legends™ Checkout</h2>
    <p style="color:rgba(255,255,255,.68);font-size:.86rem;margin-top:4px;">
      Review your crew pack below to complete your order and generate your serialized care-tag authentication.
    </p>
    <div style="margin:16px 0;padding:14px;background:rgba(255,255,255,.04);border-radius:10px;border:1px solid rgba(255,255,255,.12);max-height:190px;overflow-y:auto;">
      ${Array.from(state.cart.entries()).map(([id, entry]) => {
        const t = CATALOG_BY_ID[entry.id || id];
        if (!t) return '';
        return `<div style="display:flex;justify-content:space-between;padding:5px 0;border-bottom:1px dashed rgba(255,255,255,.1);font-size:.84rem;">
          <span><strong>${escHtml(t.name)}</strong> (${escHtml(entry.size)}) × ${entry.qty}</span>
          <span style="color:var(--volt);font-weight:800;">$${(t.price * entry.qty).toFixed(2)}</span>
        </div>`;
      }).join('')}
      <div style="display:flex;justify-content:space-between;padding-top:10px;font-size:1.05rem;font-weight:900;">
        <span>Total Due (${totalCount} tee${totalCount !== 1 ? 's' : ''})</span>
        <span style="color:var(--volt);">$${finalTotal.toFixed(2)}</span>
      </div>
    </div>

    <form id="checkout-form" style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
      <input type="text" class="studio-input" required placeholder="Warrior / Crew Name" value="Lil Drip Crew">
      <input type="email" class="studio-input" required placeholder="Email for Tracking" value="legend@diabeticdripwear.com">
      <input type="text" class="studio-input" required placeholder="Street Address" style="grid-column:1 / -1;" value="97 Legend Way">
      <button type="submit" class="btn primary" style="grid-column:1 / -1;margin-top:6px;">
        🔥 Confirm Order · $${finalTotal.toFixed(2)}
      </button>
    </form>
  `;

  modal.classList.add('open');

  $('#checkout-close', panel)?.addEventListener('click', () => modal.classList.remove('open'));
  $('#checkout-form', panel)?.addEventListener('submit', (e) => {
    e.preventDefault();
    SND.cash();
    panel.innerHTML = `
      <button type="button" class="sg-close" id="checkout-done-close">✕</button>
      <div style="text-align:center;padding:18px 10px;">
        <div style="font-size:3rem;">👑</div>
        <h2 style="font-family:var(--font-display);color:var(--volt);font-size:1.6rem;margin-top:8px;">ORDER CONFIRMED, LEGEND!</h2>
        <p style="color:rgba(255,255,255,.8);margin-top:8px;font-size:.95rem;">
          Your <strong>${totalCount}-Tee Diabetic Dripwear™ Pack</strong> is locked in at <strong>97 mg/dL</strong> perfection.
        </p>
        <div style="margin:18px auto;padding:14px;max-width:420px;background:var(--ink);border:1.5px dashed var(--cyan);border-radius:10px;font-family:var(--font-nerd);">
          <div style="color:var(--cyan);font-size:.75rem;">AUTHENTIC WOVEN NECK SERIAL</div>
          <div style="color:var(--volt);font-size:1.2rem;font-weight:900;margin-top:4px;">${serial}</div>
          <div style="color:rgba(255,255,255,.65);font-size:.78rem;margin-top:4px;">Total Charged: $${finalTotal.toFixed(2)}</div>
        </div>
        <button type="button" class="btn primary" id="checkout-finish-btn">Back to Storefront</button>
      </div>
    `;
    state.cart.clear();
    saveState();
    renderCatalog();
    updateCartDrawer();
    updateBundle();

    $('#checkout-done-close', panel)?.addEventListener('click', () => modal.classList.remove('open'));
    $('#checkout-finish-btn', panel)?.addEventListener('click', () => modal.classList.remove('open'));
  });
}

/* ── PWA Service Worker Registration ─────────────────────── */
function initPWA() {
  if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./public/sw.js').catch(() => {});
  }
}

/* ── Initialize Storefront on DOMContentLoaded ───────────── */
if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', () => {
    loadState();
    applyBrandImagesToDOM();
    initBundlePresets();
    renderCatalog();
    updateCartDrawer();
    updateBundle();
    initHeroUpload();
    applyCustomizer();
    initPWA();

    // Mobile nav toggle
    const hamburger = $('#hamburger');
    const nav = $('#nav');
    if (hamburger && nav) {
      hamburger.addEventListener('click', () => {
        nav.classList.toggle('open');
      });
    }

    // Quick View modal events
    $('#qv-close')?.addEventListener('click', closeQuickView);
    $('#quickview')?.addEventListener('click', (e) => {
      if (e.target === e.currentTarget) closeQuickView();
    });
    $('#qv-cart')?.addEventListener('click', () => {
      if (!state.selectedId) return;
      const tee = CATALOG_BY_ID[state.selectedId];
      const chosenSize = $('#qv-size-select')?.value || defaultSizeForTee(tee);
      addToCart(state.selectedId, tee?.colorway || 'OG Black & Silver', chosenSize);
      closeQuickView();
    });
    $('#qv-remove')?.addEventListener('click', () => {
      if (!state.selectedId) return;
      removeFromCart(state.selectedId, 999);
      closeQuickView();
    });
    $('#qv-size-guide')?.addEventListener('click', () => {
      closeQuickView();
      openSizeGuide('adults');
    });

    // Spray Lab Customizer bindings
    $$('input[name="base"], input[name="style"]').forEach(inp => {
      inp.addEventListener('change', () => {
        SND.flip();
        applyCustomizer();
      });
    });
    $('#customizer-role')?.addEventListener('change', applyCustomizer);
    $('#customizer-size')?.addEventListener('change', applyCustomizer);
    $('#customizer-tag-text')?.addEventListener('input', applyCustomizer);

    $$('#studio-view-toggle .view-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        $$('#studio-view-toggle .view-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.studioView = btn.dataset.studioView || 'front';
        SND.flip();
        applyCustomizer();
      });
    });

    $('#customizer-add-cart')?.addEventListener('click', addCustomStudioTeeToCart);
    $('#studio-size-guide-btn')?.addEventListener('click', () => openSizeGuide('adults'));

    $('#customizer-reset')?.addEventListener('click', () => {
      const defBase = $('input[name="base"][value="black"]');
      const defStyle = $('input[name="style"][value="drip"]');
      if (defBase) defBase.checked = true;
      if (defStyle) defStyle.checked = true;
      if ($('#customizer-role')) $('#customizer-role').value = 'Adult';
      if ($('#customizer-size')) $('#customizer-size').value = 'Adult L';
      if ($('#customizer-tag-text')) $('#customizer-tag-text').value = '97 mg/dL';
      state.studioView = 'front';
      $$('#studio-view-toggle .view-btn').forEach(b => b.classList.toggle('active', b.dataset.studioView === 'front'));
      SND.flip();
      applyCustomizer();
      toast('Spray Lab reset to OG Silver Drip.', 'info', '↺');
    });

    // Bundle Builder actions
    $('#bundle-to-cart')?.addEventListener('click', () => {
      if (!state.cart.size) {
        const defPreset = BUNDLE_PRESETS[0];
        for (const item of defPreset.items) {
          const tee = CATALOG_BY_ID[item.id];
          if (tee) addToCart(tee.id, tee.colorway, item.size, 1, true);
        }
        toast('Loaded Whole Family 5-Pack (25% OFF) into your Drip Bag!', 'success', '🔥');
      }
      openCart();
    });

    $('#bundle-clear')?.addEventListener('click', () => {
      state.cart.clear();
      saveState();
      SND.remove();
      renderCatalog();
      updateCartDrawer();
      updateBundle();
      toast('Cleared Crew Bundle Pack.', 'info', '↺');
    });

    // Cart Drawer & Promo Code
    $('#cart-btn')?.addEventListener('click', (e) => {
      e.preventDefault();
      openCart();
    });
    $('#drawer-overlay')?.addEventListener('click', closeCart);
    $('#drawer-close')?.addEventListener('click', closeCart);
    $('#checkout-btn')?.addEventListener('click', openCheckoutModal);
    $('#checkout-modal')?.addEventListener('click', (e) => {
      if (e.target === e.currentTarget) e.currentTarget.classList.remove('open');
    });

    $('#promo-apply')?.addEventListener('click', () => {
      const code = ($('#promo-input')?.value || '').trim().toUpperCase();
      if (code === 'LILDRIP97' || code === 'LEGEND10' || code === 'DRIP10') {
        state.promoCode = code;
        state.promoPct = 10;
        saveState();
        SND.cash();
        updateCartDrawer();
        toast(`Promo code ${code} applied: Extra 10% OFF!`, 'success', '🔥');
      } else {
        toast('Try promo code LILDRIP97 for an extra 10% OFF!', 'error', '✦');
      }
    });

    // Catalog Filter Tabs
    $$('#filt-tabs .filt-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        $$('#filt-tabs .filt-tab').forEach(x => x.classList.remove('active'));
        tab.classList.add('active');
        state.activeFilter = tab.dataset.filter || 'all';
        renderCatalog();
      });
    });

    // Footer filter links
    $$('[data-footer-filter]').forEach(link => {
      link.addEventListener('click', () => {
        const f = link.dataset.footerFilter;
        state.activeFilter = f;
        $$('#filt-tabs .filt-tab').forEach(x => x.classList.toggle('active', x.dataset.filter === f));
        renderCatalog();
      });
    });

    // Colorway & Sort selects
    $('#colorway-filter')?.addEventListener('change', (e) => {
      state.colorwayFilter = e.target.value;
      renderCatalog();
    });
    $('#sort-select')?.addEventListener('change', (e) => {
      state.sortBy = e.target.value;
      renderCatalog();
    });

    // Search input & clear
    $('#search')?.addEventListener('input', (e) => {
      state.search = e.target.value;
      renderCatalog();
    });
    $$('.clear').forEach(c => c.addEventListener('click', () => {
      if ($('#search')) $('#search').value = '';
      state.search = '';
      renderCatalog();
    }));

    // Global Front/Back View Toggle
    $$('.catalog-toolbar .view-btn').forEach(b => b.addEventListener('click', () => {
      $$('.catalog-toolbar .view-btn').forEach(x => x.classList.remove('active'));
      b.classList.add('active');
      state.viewMode = b.dataset.view || 'front';
      state.flippedCards.clear();
      SND.flip();
      renderCatalog();
    }));

    // Size Guide Modal
    $('#size-guide-open')?.addEventListener('click', () => openSizeGuide('adults'));
    $('.sg-nav')?.addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (btn && btn.dataset.cat) openSizeGuide(btn.dataset.cat);
    });
    $('#sg-close')?.addEventListener('click', () => $('#size-guide')?.classList.remove('open'));
    $('#size-guide')?.addEventListener('click', (e) => {
      if (e.target === e.currentTarget) $('#size-guide')?.classList.remove('open');
    });

    // Sound Toggle
    const syncSoundIcon = () => {
      const ic = $('#sound-icon');
      if (ic) ic.textContent = state.sound ? '🔊' : '🔇';
    };
    syncSoundIcon();
    $('#sound-toggle')?.addEventListener('click', () => {
      state.sound = !state.sound;
      syncSoundIcon();
      saveState();
      if (state.sound) SND.add();
      toast(state.sound ? 'Street Audio FX On' : 'Audio Muted', 'info', state.sound ? '🔊' : '🔇');
    });

    // Restock Alerts Notification Button
    $('#notify-btn')?.addEventListener('click', async () => {
      if (typeof Notification === 'undefined') {
        toast('VIP Drop & Restock Alerts subscribed!', 'success', '🔔');
        return;
      }
      if (Notification.permission === 'default') {
        const perm = await Notification.requestPermission();
        toast(perm === 'granted' ? 'Drop & Restock notifications enabled!' : 'VIP Alerts active in-app.', 'success', '🔔');
      } else {
        toast('Drop & Restock alerts are active — all 33 tees in stock!', 'success', '🔔');
      }
    });

    // Escape key closes open modals/drawers
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeQuickView();
        closeCart();
        $('#size-guide')?.classList.remove('open');
        $('#checkout-modal')?.classList.remove('open');
      }
    });
  });
}
