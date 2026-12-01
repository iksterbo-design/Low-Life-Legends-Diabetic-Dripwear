/* ==========================================================================
   LOW LIFE LEGENDS™  •  Diabetic Dripwear — Storefront Engine (v3 · 102 Shirts)
   app.js — 102-Shirt Catalog (34 Designs × 3 Colorways), Interactive Roster,
            Spray Lab Studio (17 Roles), Multi-Size Bundle Builder & Drip Bag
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

let svgUidCounter = 0;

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
  cart: new Map(),                     // compositeKey (`${id}__${size}`) -> { id, qty, size, colorway, customMeta }
  selectedId: null,                    // quick-view product SKU id
  qvPreviewGraphic: null,              // quick-view graphic override
  qvPreviewView: 'front',              // quick-view front | back
  viewMode: 'front',                   // global catalog view: front | back
  displayMode: 'grouped',              // 'grouped' (34 designs w/ 3 swatches) | 'expanded' (all 102 SKUs)
  artOverlay: false,                   // false = crisp streetwear SVG vector | true = official brand PNG print overlay
  selectedColorByDesign: new Map(),    // designId -> 'og' | 'cyan' | 'pinkcamo'
  flippedCards: new Set(),             // cardKey -> flipped state
  activeFilter: 'all',
  colorwayFilter: 'all',
  sortBy: 'featured',
  search: '',
  studioView: 'front',                 // front | back | art
  promoCode: '',
  promoPct: 0,
  sound: true,
  brandImages: {
    'drip-logo': (typeof window !== 'undefined' && window.BRAND_ASSETS_DATA && window.BRAND_ASSETS_DATA['drip-logo']) || 'assets/logo/diabetic-life-drip-logo.png',
    'wordmark':  (typeof window !== 'undefined' && window.BRAND_ASSETS_DATA && window.BRAND_ASSETS_DATA['wordmark'])  || 'assets/logo/low-life-legends-arched.png',
    'mascot':    (typeof window !== 'undefined' && window.BRAND_ASSETS_DATA && window.BRAND_ASSETS_DATA['mascot'])    || 'assets/logo/lil-drip-mascot-crest.png',
  },
};

function makeCartKey(id, size) {
  return `${id}__${size}`;
}

function defaultSizeForTee(tee) {
  if (!tee) return 'Adult L';
  if (tee.cat === 'Kids' || (tee.fit && tee.fit.includes('Youth–Teen'))) return 'Youth M';
  if (tee.cat === 'Teens') return 'Teen L';
  return 'Adult L';
}

/* ── Native <dialog> Helpers (with graceful fallback) ────── */
function showModalDialog(dlg) {
  if (!dlg) return;
  if (typeof dlg.showModal === 'function') {
    if (!dlg.open) dlg.showModal();
  } else {
    dlg.setAttribute('open', '');
  }
}

function closeModalDialog(dlg) {
  if (!dlg) return;
  if (typeof dlg.close === 'function') {
    if (dlg.open) dlg.close();
  } else {
    dlg.removeAttribute('open');
  }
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
    localStorage.setItem('lll_dripwear_cart_v3', JSON.stringify({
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
    const raw = localStorage.getItem('lll_dripwear_cart_v3');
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
      state.cart = new Map(data.cart.filter(([, v]) => v && v.qty > 0 && CATALOG_BY_ID[v.id]));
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
  for (const item of state.cart.values()) {
    const t = CATALOG_BY_ID[item.id];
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

  // Update mobile floating bar
  const mcb = $('#mobile-cart-bar');
  if (mcb) {
    if (count > 0) {
      mcb.hidden = false;
      const tier = getBundleTier(count);
      const sub = cartSubtotal();
      const finalAmt = sub * (1 - tier.pct / 100);
      if ($('#mcb-count')) $('#mcb-count').textContent = `${count} tee${count !== 1 ? 's' : ''} · $${finalAmt.toFixed(2)}`;
      if ($('#mcb-sub')) {
        $('#mcb-sub').textContent = tier.pct > 0
          ? `${tier.pct}% Crew Bundle Discount Active!`
          : `Add ${3 - count} more for 15% OFF`;
      }
    } else {
      mcb.hidden = true;
    }
  }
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

function playTone(freq, dur = 0.12, type = 'sine', vol = 0.18) {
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
  add:    () => { playTone(587.33, 0.08, 'triangle', 0.16); setTimeout(() => playTone(880, 0.12, 'sine', 0.18), 60); },
  remove: () => playTone(293.66, 0.14, 'sawtooth', 0.12),
  flip:   () => playTone(740, 0.06, 'sine', 0.11),
  cash:   () => { playTone(523.25, 0.08, 'sine', 0.18); setTimeout(() => playTone(659.25, 0.08, 'sine', 0.18), 80); setTimeout(() => playTone(1046.5, 0.18, 'triangle', 0.2), 160); },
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
  }, 2700);
}

/* ── Streetwear Graphic Vector Artwork Generator ─────────── */
function renderChestArtwork(graphic, isLightTee, tagText = '97 mg/dL', roleLabel = 'CREW', accentHex = '#B8BCC2', useOfficialArt = false) {
  const { ink, volt, magenta, cyan, silver, white } = PALETTE;
  const primaryText = isLightTee ? ink : (accentHex === '#00D4FF' ? cyan : accentHex === '#FF148A' ? '#FF8FD0' : silver);
  const outline = isLightTee ? ink : '#000000';
  const cleanTag = escHtml(tagText || '97 mg/dL');
  const cleanRole = escHtml((roleLabel || 'LEGEND').toUpperCase());

  if (useOfficialArt) {
    const artKey = (graphic === 'legend' || graphic === 'pinkcamo') ? 'mascot' : 'drip-logo';
    const imgSrc = escHtml(state.brandImages[artKey] || '');
    const pillLabel = cleanRole === cleanTag.toUpperCase() ? `${cleanRole} · 97 MG/DL` : `${cleanRole} · ${cleanTag}`;
    return `
      <g transform="translate(86, 86)">
        <rect x="4" y="4" width="120" height="114" rx="12" fill="#050608" stroke="${accentHex || volt}" stroke-width="2" opacity="0.92"/>
        <image href="${imgSrc}" x="8" y="8" width="112" height="106" preserveAspectRatio="xMidYMid meet"/>
        <rect x="10" y="122" width="108" height="20" rx="5" fill="${ink}" stroke="${accentHex || cyan}" stroke-width="1.6"/>
        <text x="64" y="135" text-anchor="middle" font-family="'Arial Black', sans-serif" font-size="9" font-weight="900" fill="${volt}">${pillLabel}</text>
      </g>
    `;
  }

  if (graphic === 'drip') {
    return `
      <g transform="translate(85, 92)">
        <ellipse cx="65" cy="54" rx="60" ry="44" fill="${cyan}" opacity="0.16"/>
        <ellipse cx="72" cy="64" rx="52" ry="36" fill="${magenta}" opacity="0.16"/>
        <text x="65" y="34" text-anchor="middle" font-family="'Arial Black', Impact, sans-serif" font-size="23" font-weight="900" letter-spacing="1.5" fill="${primaryText}" stroke="${outline}" stroke-width="4" paint-order="stroke">DIABETIC</text>
        <path d="M18 35 L18 51 Q18 55 21 55 Q24 55 24 51 L24 35 Z" fill="${primaryText}"/>
        <path d="M58 35 L58 56 Q58 60 61 60 Q64 60 64 56 L64 35 Z" fill="${primaryText}"/>
        <path d="M104 35 L104 52 Q104 56 107 56 Q110 56 110 52 L110 35 Z" fill="${primaryText}"/>
        <circle cx="61" cy="66" r="2.5" fill="${primaryText}"/>
        <text x="65" y="76" text-anchor="middle" font-family="'Arial Black', Impact, sans-serif" font-size="30" font-weight="900" letter-spacing="2" fill="${volt}" stroke="${magenta}" stroke-width="3.5" paint-order="stroke">LiFE™</text>
        <path d="M34 77 L34 96 Q34 100 37 100 Q40 100 40 96 L40 77 Z" fill="${volt}"/>
        <path d="M66 77 L66 104 Q66 108 69 108 Q72 108 72 104 L72 77 Z" fill="${volt}"/>
        <path d="M94 77 L94 93 Q94 97 97 97 Q100 97 100 93 L100 77 Z" fill="${volt}"/>
        <circle cx="69" cy="114" r="3" fill="${volt}"/>
        <rect x="14" y="120" width="102" height="19" rx="5" fill="${ink}" stroke="${accentHex || cyan}" stroke-width="1.5"/>
        <text x="65" y="133" text-anchor="middle" font-family="'Courier New', monospace" font-size="10" font-weight="900" fill="${volt}">${cleanTag}</text>
      </g>
    `;
  }

  if (graphic === 'bolt') {
    return `
      <g transform="translate(85, 90)">
        <circle cx="20" cy="22" r="14" fill="${magenta}" opacity="0.28"/>
        <circle cx="110" cy="30" r="16" fill="${cyan}" opacity="0.25"/>
        <circle cx="14" cy="14" r="3.5" fill="${volt}"/>
        <circle cx="116" cy="18" r="3" fill="${magenta}"/>
        <polygon points="72,4 44,54 66,54 52,106 94,46 70,46" fill="${cyan}" opacity="0.35"/>
        <text x="65" y="34" text-anchor="middle" font-family="'Arial Black', Impact, sans-serif" font-size="24" font-weight="900" fill="${volt}" stroke="${ink}" stroke-width="4.5" paint-order="stroke">LOW LiFE</text>
        <text x="65" y="64" text-anchor="middle" font-family="'Arial Black', Impact, sans-serif" font-size="22" font-weight="900" fill="${magenta}" stroke="${ink}" stroke-width="4.5" paint-order="stroke">LEGENDS™</text>
        <rect x="6" y="76" width="118" height="22" rx="4" fill="${volt}" stroke="${ink}" stroke-width="2.5" transform="rotate(-2 65 87)"/>
        <text x="65" y="91" text-anchor="middle" font-family="'Arial Black', sans-serif" font-size="10.2" font-weight="900" letter-spacing=".7" fill="${ink}" transform="rotate(-2 65 87)">${cleanRole.slice(0, 11)} · ${cleanTag}</text>
        <path d="M28 99 L28 116 Q28 120 31 120 Q34 120 34 116 L34 99 Z" fill="${magenta}"/>
        <path d="M98 97 L98 114 Q98 118 101 118 Q104 118 104 114 L104 97 Z" fill="${cyan}"/>
      </g>
    `;
  }

  if (graphic === 'pinkcamo') {
    return `
      <g transform="translate(85, 90)">
        <rect x="8" y="8" width="114" height="114" rx="14" fill="#2A081C" stroke="${magenta}" stroke-width="3"/>
        <path d="M16 26 Q36 14 52 28 T88 24 Q108 30 102 48 Q84 56 62 44 T22 50 Z" fill="${magenta}" opacity="0.58"/>
        <path d="M18 74 Q42 62 68 76 T110 72 Q116 92 94 104 Q66 112 42 96 T18 92 Z" fill="#7A1248" opacity="0.78"/>
        <path d="M34 46 Q58 36 84 52 Q96 64 76 74 Q48 80 30 64 Z" fill="#08090C" opacity="0.65"/>
        <path d="M45 32 L52 16 L65 26 L78 16 L85 32 Z" fill="${volt}" stroke="${ink}" stroke-width="2.5"/>
        <text x="65" y="62" text-anchor="middle" font-family="'Arial Black', Impact, sans-serif" font-size="22" font-weight="900" fill="${white}" stroke="${ink}" stroke-width="4.5" paint-order="stroke">LIL DRIP™</text>
        <text x="65" y="84" text-anchor="middle" font-family="'Arial Black', sans-serif" font-size="12.5" font-weight="900" fill="${cyan}" stroke="${ink}" stroke-width="3" paint-order="stroke">${cleanRole.slice(0, 12)}</text>
        <rect x="24" y="94" width="82" height="20" rx="6" fill="${ink}" stroke="${volt}" stroke-width="2"/>
        <text x="65" y="108" text-anchor="middle" font-family="'Courier New', monospace" font-size="11" font-weight="900" fill="${volt}">${cleanTag}</text>
      </g>
    `;
  }

  if (graphic === 'cyan') {
    return `
      <g transform="translate(85, 90)">
        <circle cx="65" cy="58" r="52" fill="${cyan}" opacity="0.16"/>
        <path d="M14 42 Q40 18 65 36 T116 32" stroke="${cyan}" stroke-width="5" fill="none" stroke-linecap="round"/>
        <text x="65" y="54" text-anchor="middle" font-family="'Arial Black', Impact, sans-serif" font-size="23" font-weight="900" letter-spacing="1.5" fill="${cyan}" stroke="${ink}" stroke-width="4.5" paint-order="stroke">DIABETIC</text>
        <text x="65" y="84" text-anchor="middle" font-family="'Arial Black', Impact, sans-serif" font-size="25" font-weight="900" letter-spacing="2" fill="${volt}" stroke="${ink}" stroke-width="4.5" paint-order="stroke">DRIPWEAR</text>
        <path d="M26 86 L26 106 Q26 110 29 110 Q32 110 32 106 L32 86 Z" fill="${cyan}"/>
        <path d="M64 86 L64 112 Q64 116 67 116 Q70 116 70 112 L70 86 Z" fill="${cyan}"/>
        <path d="M100 86 L100 103 Q100 107 103 107 Q106 107 106 103 L106 86 Z" fill="${magenta}"/>
        <rect x="14" y="118" width="102" height="18" rx="4" fill="${magenta}" stroke="${ink}" stroke-width="2"/>
        <text x="65" y="131" text-anchor="middle" font-family="'Arial Black', sans-serif" font-size="9.5" font-weight="900" fill="${white}">${cleanRole.slice(0, 12)} · 97</text>
      </g>
    `;
  }

  if (graphic === 'legend') {
    return `
      <g transform="translate(85, 86)">
        <path d="M65 6 L118 26 L118 72 C118 104 94 124 65 134 C36 124 12 104 12 72 L12 26 Z" fill="#0D3B52" stroke="${volt}" stroke-width="3.5"/>
        <path d="M65 13 L111 31 L111 71 C111 98 90 116 65 125 C40 116 19 98 19 71 L19 31 Z" fill="none" stroke="${magenta}" stroke-width="1.5" stroke-dasharray="5 3"/>
        <path d="M46 32 L53 18 L65 26 L77 18 L84 32 Z" fill="${volt}" stroke="${ink}" stroke-width="2"/>
        <rect x="28" y="38" width="74" height="46" rx="8" fill="${ink}" stroke="${cyan}" stroke-width="2.5"/>
        <text x="65" y="64" text-anchor="middle" font-family="'Courier New', monospace" font-size="22" font-weight="900" fill="${volt}">97</text>
        <text x="65" y="77" text-anchor="middle" font-family="'Courier New', monospace" font-size="9.5" font-weight="700" fill="${cyan}">mg/dL LEGEND</text>
        <rect x="18" y="92" width="94" height="20" rx="5" fill="${magenta}" stroke="${ink}" stroke-width="2"/>
        <text x="65" y="106" text-anchor="middle" font-family="'Arial Black', sans-serif" font-size="9.8" font-weight="900" fill="${white}">${cleanRole.slice(0, 13)}</text>
      </g>
    `;
  }

  // 'tag' (Neon Stencil Tag)
  return `
    <g transform="translate(85, 90)">
      <rect x="8" y="10" width="114" height="110" rx="10" fill="${ink}" stroke="${cyan}" stroke-width="2.5" stroke-dasharray="8 4"/>
      <path d="M22 22 L42 104 M36 20 L56 104 M50 22 L70 104" stroke="${magenta}" stroke-width="4" opacity="0.55" stroke-linecap="round"/>
      <text x="65" y="48" text-anchor="middle" font-family="'Arial Black', Impact, sans-serif" font-size="22" font-weight="900" fill="${cyan}" stroke="${ink}" stroke-width="4" paint-order="stroke">LOW LiFE</text>
      <text x="65" y="76" text-anchor="middle" font-family="'Arial Black', Impact, sans-serif" font-size="21" font-weight="900" fill="${volt}" stroke="${ink}" stroke-width="4" paint-order="stroke">LEGENDS™</text>
      <text x="65" y="104" text-anchor="middle" font-family="'Courier New', monospace" font-size="10.5" font-weight="900" fill="${white}">${cleanRole.slice(0, 12)} · 97</text>
    </g>
  `;
}

function renderBackArtwork(teeOrMeta, isLightTee, uid, useOfficialArt = false) {
  const { ink, volt, magenta, cyan, silver, white } = PALETTE;
  const role = escHtml((teeOrMeta.role || 'LEGEND').toUpperCase());
  const headline = escHtml(teeOrMeta.backHeadline || `${role} EDITION · 97 MG/DL`);
  const archColor = teeOrMeta.colorway === 'OG Black & Silver'
    ? (isLightTee ? ink : silver)
    : teeOrMeta.colorway === 'Petrol Electric Cyan'
      ? cyan
      : volt;

  if (useOfficialArt) {
    const wmSrc = escHtml(state.brandImages['wordmark'] || '');
    return `
      <g transform="translate(70, 74)">
        <image href="${wmSrc}" x="2" y="0" width="156" height="66" preserveAspectRatio="xMidYMid meet"/>
        <text x="80" y="114" text-anchor="middle" font-family="'Arial Black', Impact, sans-serif" font-size="56" font-weight="900" fill="${volt}" stroke="${magenta}" stroke-width="4" paint-order="stroke">97</text>
        <rect x="40" y="120" width="80" height="16" rx="4" fill="${ink}" stroke="${cyan}" stroke-width="1.5"/>
        <text x="80" y="131" text-anchor="middle" font-family="'Courier New', monospace" font-size="9" font-weight="900" fill="${white}">mg/dL CREW</text>
        <rect x="8" y="144" width="144" height="24" rx="5" fill="${magenta}" stroke="${ink}" stroke-width="2"/>
        <text x="80" y="160" text-anchor="middle" font-family="'Arial Black', sans-serif" font-size="10.8" font-weight="900" letter-spacing="1" fill="${white}">${role.slice(0, 15)} EDITION</text>
        <text x="80" y="182" text-anchor="middle" font-family="'Courier New', monospace" font-size="7.2" font-weight="700" fill="${isLightTee ? ink : silver}">${headline.slice(0, 32)}</text>
      </g>
    `;
  }

  return `
    <g transform="translate(70, 74)">
      <path id="back-arch-${uid}" d="M 10,42 Q 80,6 150,42" fill="none"/>
      <text font-family="'Arial Black', Impact, sans-serif" font-size="16.5" font-weight="900" letter-spacing="1.5" fill="${archColor}" stroke="${ink}" stroke-width="3.5" paint-order="stroke">
        <textPath href="#back-arch-${uid}" startOffset="50%" text-anchor="middle">LOW LiFE LEGENDS™</textPath>
      </text>
      <text x="80" y="46" text-anchor="middle" font-family="'Courier New', monospace" font-size="9" font-weight="900" letter-spacing="2" fill="${cyan}">DIABETIC DRIPWEAR</text>
      <text x="80" y="112" text-anchor="middle" font-family="'Arial Black', Impact, sans-serif" font-size="64" font-weight="900" fill="${volt}" stroke="${magenta}" stroke-width="4" paint-order="stroke">97</text>
      <rect x="42" y="118" width="76" height="16" rx="4" fill="${ink}" stroke="${cyan}" stroke-width="1.5"/>
      <text x="80" y="129" text-anchor="middle" font-family="'Courier New', monospace" font-size="9.5" font-weight="900" fill="${white}">mg/dL CREW</text>
      <rect x="8" y="144" width="144" height="24" rx="5" fill="${magenta}" stroke="${ink}" stroke-width="2"/>
      <text x="80" y="160" text-anchor="middle" font-family="'Arial Black', sans-serif" font-size="10.8" font-weight="900" letter-spacing="1" fill="${white}">${role.slice(0, 15)} EDITION</text>
      <text x="80" y="182" text-anchor="middle" font-family="'Courier New', monospace" font-size="7.2" font-weight="700" fill="${isLightTee ? ink : silver}">${headline.slice(0, 32)}</text>
      <circle cx="24" cy="82" r="3" fill="${cyan}"/>
      <circle cx="136" cy="88" r="3.5" fill="${magenta}"/>
      <circle cx="130" cy="74" r="2" fill="${volt}"/>
    </g>
  `;
}

/* ── Complete 230 GSM Streetwear T-Shirt Silhouette SVG ─── */
function renderShirtSVG(tee, isBack = false, customOverrides = null) {
  svgUidCounter += 1;
  const uid = `u${svgUidCounter}`;
  const baseHex = customOverrides?.baseHex || tee.baseHex || '#08090C';
  const accentHex = customOverrides?.accentHex || tee.accentHex || '#B8BCC2';
  const isLightTee = baseHex.toUpperCase() === '#FFFFFF' || baseHex.toUpperCase() === '#F5F1E6';
  const isPinkCamoBase = baseHex.toUpperCase() === '#1D0916' || baseHex.toUpperCase() === '#3A0A28' || tee.colorwaySlug === 'pinkcamo';
  const strokeColor = isLightTee ? '#1A1D24' : 'rgba(255,255,255,0.26)';
  const collarFill = isLightTee ? '#E5E0D2' : '#050608';
  const graphic = customOverrides?.graphic || tee.graphic || 'drip';
  const roleLabel = customOverrides?.role || tee.role || 'Adult';
  const tagText = customOverrides?.tagText || tee.badgeText || '97 mg/dL';
  const useOfficialArt = customOverrides?.useOfficialArt !== undefined ? customOverrides.useOfficialArt : state.artOverlay;

  const teePath = 'M 96,24 Q 150,42 204,24 L 252,44 L 288,118 L 242,142 L 224,104 L 224,322 Q 150,328 76,322 L 76,104 L 58,142 L 12,118 L 48,44 Z';

  return `
    <svg viewBox="0 0 300 350" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${escHtml(tee.name)} ${isBack ? 'Back' : 'Front'} View">
      <defs>
        <linearGradient id="shade-${uid}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#FFFFFF" stop-opacity="${isLightTee ? '0.06' : '0.09'}"/>
          <stop offset="48%" stop-color="#000000" stop-opacity="0"/>
          <stop offset="100%" stop-color="#000000" stop-opacity="0.38"/>
        </linearGradient>
        ${isPinkCamoBase ? `
          <pattern id="camo-${uid}" width="110" height="110" patternUnits="userSpaceOnUse" patternTransform="rotate(-14)">
            <rect width="110" height="110" fill="#180712"/>
            <path d="M-8 22 C8 4, 34 6, 48 22 C60 36, 42 54, 20 50 C0 46, -16 36, -8 22 Z" fill="#FF148A" opacity="0.24"/>
            <path d="M58 6 C78 -6, 106 8, 114 26 C118 42, 92 52, 72 44 C56 38, 46 18, 58 6 Z" fill="#7A1248" opacity="0.48"/>
            <path d="M24 64 C46 50, 78 58, 86 78 C92 94, 68 108, 44 102 C22 96, 10 78, 24 64 Z" fill="#FF148A" opacity="0.2"/>
            <path d="M76 58 C94 48, 114 62, 112 86 C110 102, 86 112, 74 96 C64 82, 62 66, 76 58 Z" fill="#08090C" opacity="0.52"/>
            <path d="M-4 76 C12 66, 28 76, 24 94 C20 108, 0 112, -8 98 Z" fill="#7A1248" opacity="0.46"/>
            <ellipse cx="52" cy="46" rx="14" ry="8" fill="#08090C" opacity="0.45"/>
          </pattern>
        ` : ''}
      </defs>

      <!-- Floor Drop Shadow -->
      <ellipse cx="150" cy="336" rx="92" ry="8" fill="#000000" opacity="0.48"/>

      <!-- Heavyweight 230 GSM Boxy Drop-Shoulder Tee Body -->
      <path d="${teePath}"
            fill="${isPinkCamoBase ? `url(#camo-${uid})` : baseHex}"
            stroke="${strokeColor}"
            stroke-width="2.5"
            stroke-linejoin="round"/>

      <!-- Subtle 3D Fabric Drape Shading Overlay -->
      <path d="${teePath}" fill="url(#shade-${uid})" pointer-events="none"/>

      <!-- Drop-Shoulder & Hem Double-Needle Stitch Lines -->
      <path d="M 76,104 L 56,48 M 224,104 L 244,48" stroke="${strokeColor}" stroke-width="1.2" stroke-dasharray="3 2" opacity="0.58"/>
      <path d="M 79,315 Q 150,321 221,315" fill="none" stroke="${strokeColor}" stroke-width="1" stroke-dasharray="3 2" opacity="0.45"/>

      <!-- Crewneck Ribbed Collar -->
      ${isBack ? `
        <path d="M 96,24 Q 150,36 204,24 Q 150,44 96,24 Z" fill="${collarFill}" stroke="${strokeColor}" stroke-width="2"/>
      ` : `
        <path d="M 96,24 Q 150,46 204,24 Q 194,58 150,58 Q 106,58 96,24 Z" fill="${collarFill}" stroke="${strokeColor}" stroke-width="2"/>
        <rect x="132" y="32" width="36" height="14" rx="2" fill="#08090C" stroke="#FFE600" stroke-width="1"/>
        <text x="150" y="41" text-anchor="middle" font-family="'Arial Black', sans-serif" font-size="6.5" fill="#FFE600">LLL™ 230G</text>
      `}

      <!-- Left Sleeve Lil Drip / Role Crest Badge -->
      <g transform="translate(239, 86) rotate(-24)">
        <rect x="0" y="0" width="36" height="22" rx="4" fill="#FF148A" stroke="#08090C" stroke-width="1.8"/>
        <text x="18" y="10" text-anchor="middle" font-family="'Arial Black', sans-serif" font-size="5.6" fill="#FFE600">97 mg/dL</text>
        <text x="18" y="18" text-anchor="middle" font-family="'Arial Black', sans-serif" font-size="${roleLabel.length > 7 ? '4.2' : '5.1'}" fill="#FFFFFF">${escHtml((roleLabel === 'Family Together' ? 'FAMILY' : roleLabel === 'Co-Parents' ? 'CO-PARENT' : roleLabel).slice(0, 9).toUpperCase())}</text>
      </g>

      <!-- Main Front or Back Print -->
      ${isBack
        ? renderBackArtwork({ ...tee, role: roleLabel, badgeText: tagText }, isLightTee, uid, useOfficialArt)
        : renderChestArtwork(graphic, isLightTee, tagText, roleLabel, accentHex, useOfficialArt)
      }

      <!-- Woven Hem Authentic Serial Tag (Front Bottom Left) -->
      ${!isBack ? `
        <g transform="translate(86, 292)">
          <rect x="0" y="0" width="54" height="18" rx="2" fill="#08090C" stroke="#B8BCC2" stroke-width="1"/>
          <text x="27" y="8" text-anchor="middle" font-family="'Courier New', monospace" font-size="5.3" font-weight="700" fill="#FFE600">DIABETIC DRIPWEAR</text>
          <text x="27" y="15" text-anchor="middle" font-family="'Courier New', monospace" font-size="4.8" fill="#00D4FF">LIF DOMESTIC 001</text>
        </g>
      ` : ''}
    </svg>
  `;
}

/* ── Roster Matrix Renderer (Exact 102-Shirt Breakdown) ──── */
function renderRosterMatrix() {
  const host = $('#roster-matrix');
  if (!host) return;
  const groups = FILTER_GROUPS.filter(g => g.id !== 'all');
  host.innerHTML = groups.map(g => `
    <button type="button" class="roster-tile ${state.activeFilter === g.id ? 'active' : ''}" data-roster-filter="${escHtml(g.id)}">
      <div class="rt-top">
        <span class="rt-name">${escHtml(g.label)}</span>
        <span class="rt-count">${g.count}</span>
      </div>
      <span class="rt-formula">${escHtml(g.formula)}</span>
    </button>
  `).join('');

  $$('[data-roster-filter]', host).forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.rosterFilter;
      setCategoryFilter(state.activeFilter === target ? 'all' : target);
    });
  });
}

function setCategoryFilter(filterId) {
  state.activeFilter = filterId || 'all';
  $$('#filt-tabs .filt-tab').forEach(x => x.classList.toggle('active', x.dataset.filter === state.activeFilter));
  renderRosterMatrix();
  renderCatalog();
}

/* ── Catalog Filtering, Sorting & Rendering ──────────────── */
function matchesQuery(item, q) {
  if (!q) return true;
  return (
    item.name.toLowerCase().includes(q) ||
    (item.baseName && item.baseName.toLowerCase().includes(q)) ||
    (item.role && item.role.toLowerCase().includes(q)) ||
    item.cat.toLowerCase().includes(q) ||
    item.fit.toLowerCase().includes(q) ||
    (item.colorway && item.colorway.toLowerCase().includes(q)) ||
    (item.desc && item.desc.toLowerCase().includes(q))
  );
}

function getFilteredItems() {
  const q = state.search.trim().toLowerCase();

  if (state.displayMode === 'expanded') {
    let list = [...CATALOG];
    if (state.activeFilter !== 'all') list = list.filter(t => t.filterKey === state.activeFilter);
    if (state.colorwayFilter !== 'all') list = list.filter(t => t.colorway === state.colorwayFilter);
    if (q) list = list.filter(t => matchesQuery(t, q));
    if (state.sortBy === 'price-asc') list.sort((a, b) => a.price - b.price);
    else if (state.sortBy === 'price-desc') list.sort((a, b) => b.price - a.price);
    else if (state.sortBy === 'name-asc') list.sort((a, b) => a.name.localeCompare(b.name));
    return { mode: 'expanded', list, totalShirts: list.length, totalDesigns: new Set(list.map(t => t.designId)).size };
  }

  // Grouped Mode: 1 card per Design (34 designs total), each with 3 live colorway swatches
  let designs = [...DESIGN_LINES];
  if (state.activeFilter !== 'all') designs = designs.filter(d => d.filterKey === state.activeFilter);

  const forcedCw = COLORWAY_OPTIONS.find(c => c.id === state.colorwayFilter);

  let resolved = designs.map(d => {
    const activeSlug = forcedCw
      ? forcedCw.slug
      : (state.selectedColorByDesign.get(d.designId) || COLORWAY_OPTIONS[0].slug);
    const sku = CATALOG_BY_ID[`${d.designId}-${activeSlug}`] || CATALOG_BY_ID[`${d.designId}-og`];
    return sku;
  });

  if (q) {
    resolved = resolved.filter(sku => {
      if (matchesQuery(sku, q)) return true;
      // Also match if any of its 3 colorways matches the search text
      return COLORWAY_OPTIONS.some(c => c.id.toLowerCase().includes(q) || c.short.toLowerCase().includes(q));
    });
  }

  if (state.sortBy === 'price-asc') resolved.sort((a, b) => a.price - b.price);
  else if (state.sortBy === 'price-desc') resolved.sort((a, b) => b.price - a.price);
  else if (state.sortBy === 'name-asc') resolved.sort((a, b) => a.baseName.localeCompare(b.baseName));

  const multiplier = forcedCw ? 1 : COLORWAY_OPTIONS.length;
  return {
    mode: 'grouped',
    list: resolved,
    totalDesigns: resolved.length,
    totalShirts: resolved.length * multiplier,
  };
}

function getQtyInCartForTee(id) {
  let total = 0;
  for (const entry of state.cart.values()) {
    if (entry.id === id) total += entry.qty;
  }
  return total;
}

function getQtyInCartForDesign(designId) {
  let total = 0;
  for (const entry of state.cart.values()) {
    const t = CATALOG_BY_ID[entry.id];
    if (t && t.designId === designId) total += entry.qty;
  }
  return total;
}

function renderCatalog() {
  const grid = $('#catalog-grid');
  if (!grid) return;

  const { mode, list, totalDesigns, totalShirts } = getFilteredItems();

  const statusBar = $('#catalog-status-bar');
  if (statusBar) {
    const activeGroup = FILTER_GROUPS.find(g => g.id === state.activeFilter);
    const catNote = activeGroup && activeGroup.id !== 'all' ? ` in <strong>${escHtml(activeGroup.label)}</strong> (${escHtml(activeGroup.formula)})` : '';
    statusBar.innerHTML = mode === 'grouped'
      ? `<span>Showing <strong>${totalDesigns} signature design${totalDesigns !== 1 ? 's' : ''}</strong> (<strong>${totalShirts} shirt${totalShirts !== 1 ? 's' : ''}</strong> across 3 colorways)${catNote}</span><span>Tap color dots on any card to preview all 3 colors live</span>`
      : `<span>Expanded View: Showing all <strong>${totalShirts} individual shirt${totalShirts !== 1 ? 's' : ''}</strong> across <strong>${totalDesigns} design${totalDesigns !== 1 ? 's' : ''}</strong>${catNote}</span><span>Every colorway shown side-by-side</span>`;
  }

  if (!list.length) {
    grid.innerHTML = `
      <div style="grid-column: 1 / -1; text-align:center; padding: 48px 20px; background: var(--ink-card); border-radius: 14px; border: 1px dashed rgba(255,255,255,.2);">
        <div style="font-size:2rem;margin-bottom:8px;">🔍</div>
        <h3 style="font-family:var(--font-display);color:var(--volt);">No Shirts Match Your Filter</h3>
        <p style="color:rgba(255,255,255,.68);font-size:.9rem;margin-top:6px;">Try clearing your search or switching back to "All Shirts (102)".</p>
        <button type="button" class="btn ghost" id="reset-catalog-filters" style="margin-top:14px;">Reset All Filters</button>
      </div>
    `;
    $('#reset-catalog-filters')?.addEventListener('click', () => {
      state.activeFilter = 'all';
      state.colorwayFilter = 'all';
      state.search = '';
      if ($('#search')) $('#search').value = '';
      if ($('#colorway-filter')) $('#colorway-filter').value = 'all';
      setCategoryFilter('all');
    });
    updateCartBadge();
    return;
  }

  grid.innerHTML = list.map((tee, idx) => {
    const cardKey = mode === 'grouped' ? tee.designId : tee.id;
    const qtyInBag = mode === 'grouped' ? getQtyInCartForDesign(tee.designId) : getQtyInCartForTee(tee.id);
    const isFlipped = state.flippedCards.has(cardKey);
    const showBack = isFlipped ? (state.viewMode === 'front') : (state.viewMode === 'back');
    const defSize = defaultSizeForTee(tee);
    const deferredCls = idx >= 6 ? ' card--deferred' : '';
    const displayTitle = mode === 'grouped' ? tee.baseName : tee.name;

    const swatchBarHtml = mode === 'grouped' ? `
      <div class="card-color-bar">
        <span class="card-color-label">3 Colors · <strong>${escHtml(tee.colorwayShort)}</strong></span>
        <div class="card-swatches" role="group" aria-label="Choose colorway for ${escHtml(tee.baseName)}">
          ${COLORWAY_OPTIONS.map(cw => `
            <button type="button"
              class="cw-dot-btn ${cw.slug === tee.colorwaySlug ? 'active' : ''}"
              style="background:${cw.swatchHex};border-color:${cw.ringHex};"
              data-pick-design="${escHtml(tee.designId)}"
              data-pick-cw="${escHtml(cw.slug)}"
              title="${escHtml(cw.label)}"
              aria-label="Preview ${escHtml(cw.label)}"
              aria-pressed="${cw.slug === tee.colorwaySlug ? 'true' : 'false'}"></button>
          `).join('')}
        </div>
      </div>
    ` : `
      <div class="card-color-bar">
        <span class="card-color-label">Colorway: <strong>${escHtml(tee.colorway)}</strong></span>
        <span style="font-size:.66rem;color:var(--cyan);font-family:var(--font-nerd);">1 OF 3</span>
      </div>
    `;

    return `
      <article class="card${deferredCls}" data-id="${escHtml(tee.id)}" data-design="${escHtml(tee.designId)}">
        <div class="card-img" data-qv="${escHtml(tee.id)}">
          <div class="card-svg">
            ${renderShirtSVG(tee, showBack)}
          </div>
          <span class="tag-ribbon">${escHtml(tee.role || tee.cat)}</span>
          <span class="cw-badge ${escHtml(tee.colorwaySlug)}">${escHtml(tee.colorwayShort)}</span>
          <button type="button" class="qv-hint" data-qv-btn="${escHtml(tee.id)}" aria-label="Quick view ${escHtml(tee.name)}">🔍 Quick View</button>
          <button type="button" class="back-view-toggle" data-flip="${escHtml(cardKey)}" aria-label="Flip shirt front or back">
            ${showBack ? '↻ Front View' : '↻ Back Print'}
          </button>
        </div>
        <div class="card-body">
          <div class="card-title-row">
            <button type="button" class="card-title-btn" data-qv-btn="${escHtml(tee.id)}">${escHtml(displayTitle)}</button>
            <div class="price">$${tee.price}</div>
          </div>
          <div class="fit">${escHtml(tee.fit)} · 230 GSM</div>
          <p class="desc-snippet">${escHtml(tee.desc || '')}</p>
          ${swatchBarHtml}
          <div class="card-controls">
            <div class="card-size-row">
              <select class="card-size-select" data-size-for="${escHtml(tee.id)}" aria-label="Size for ${escHtml(tee.name)}">
                ${SIZES.map(s => `<option value="${escHtml(s)}" ${s === defSize ? 'selected' : ''}>${escHtml(s)}</option>`).join('')}
              </select>
              ${qtyInBag > 0 ? `<span class="in-bag-indicator">✓ ${qtyInBag} in Bag</span>` : ''}
            </div>
            <button type="button" class="add" data-add="${escHtml(tee.id)}" data-cw="${escHtml(tee.colorway)}">
              + Add ${escHtml(tee.colorwayShort)} · $${tee.price}
            </button>
          </div>
        </div>
      </article>
    `;
  }).join('');

  // Bind inline 3-colorway swatch switchers
  $$('[data-pick-design]', grid).forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const dId = btn.dataset.pickDesign;
      const cwSlug = btn.dataset.pickCw;
      state.selectedColorByDesign.set(dId, cwSlug);
      if (state.colorwayFilter !== 'all') {
        state.colorwayFilter = 'all';
        if ($('#colorway-filter')) $('#colorway-filter').value = 'all';
      }
      SND.flip();
      renderCatalog();
    });
  });

  // Bind flip buttons
  $$('[data-flip]', grid).forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const key = btn.dataset.flip;
      if (state.flippedCards.has(key)) state.flippedCards.delete(key);
      else state.flippedCards.add(key);
      SND.flip();
      renderCatalog();
    });
  });

  // Bind Quick View triggers
  $$('[data-qv]', grid).forEach(imgBox => {
    imgBox.addEventListener('click', (e) => {
      if (e.target.closest('[data-flip]')) return;
      openQuickView(imgBox.dataset.qv);
    });
  });
  $$('[data-qv-btn]', grid).forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      openQuickView(btn.dataset.qvBtn);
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

/* ── Cart Operations (Multi-Size Safe!) ──────────────────── */
function addToCart(id, colorway, size = null, qtyToAdd = 1, silent = false) {
  const tee = CATALOG_BY_ID[id];
  if (!tee) return;
  if (!STOCK.get(id)) {
    toast(`${tee.name} is currently out of stock.`, 'error', '✘');
    return;
  }
  const chosenSize = size || defaultSizeForTee(tee);
  const key = makeCartKey(id, chosenSize);
  const existing = state.cart.get(key) || {
    id,
    qty: 0,
    size: chosenSize,
    colorway: colorway || tee.colorway,
    customMeta: tee.isCustom ? tee : undefined,
  };
  existing.qty += qtyToAdd;
  state.cart.set(key, existing);

  saveState();
  if (!silent) {
    SND.add();
    toast(`${tee.name} (${chosenSize}) added to Drip Bag!`, 'success', '✦');
  }
  renderCatalog();
  updateCartDrawer();
  updateBundle();
}

function removeFromCart(cartKey, qty = 999) {
  const entry = state.cart.get(cartKey);
  if (!entry) return;
  entry.qty -= qty;
  if (entry.qty <= 0) state.cart.delete(cartKey);
  else state.cart.set(cartKey, entry);

  saveState();
  SND.remove();
  toast('Updated Drip Bag.', 'info', '↺');
  renderCatalog();
  updateCartDrawer();
  updateBundle();
}

function changeCartItemSize(oldKey, newSize) {
  const entry = state.cart.get(oldKey);
  if (!entry || entry.size === newSize) return;
  const newKey = makeCartKey(entry.id, newSize);
  state.cart.delete(oldKey);
  const target = state.cart.get(newKey);
  if (target) {
    target.qty += entry.qty;
    state.cart.set(newKey, target);
  } else {
    entry.size = newSize;
    state.cart.set(newKey, entry);
  }
  saveState();
  renderCatalog();
  updateCartDrawer();
  updateBundle();
  toast(`Updated size to ${newSize}`, 'info', '📏');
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
      <div style="font-size:.82rem;">Mix any 3+ tees (even different sizes of the same shirt!) for <strong>15% OFF</strong> or 5+ tees for <strong>25% OFF</strong> automatically.</div>
    `));
  } else {
    for (const [cartKey, entry] of state.cart.entries()) {
      const tee = CATALOG_BY_ID[entry.id];
      if (!tee) continue;
      const lineTotal = tee.price * entry.qty;
      const item = el('div', { class: 'drawer-item' }, `
        <div class="dimg">${renderShirtSVG(tee, false)}</div>
        <div class="dinfo">
          <div class="dname">${escHtml(tee.name)}</div>
          <div class="dattr">${escHtml(tee.colorway)} · $${tee.price} each · <strong style="color:var(--volt)">$${lineTotal}</strong></div>
          <div class="dctrl">
            <button type="button" data-cart-qty="${escHtml(cartKey)}" data-delta="-1" aria-label="Decrease quantity">−</button>
            <span class="qty">${entry.qty}</span>
            <button type="button" data-cart-qty="${escHtml(cartKey)}" data-delta="1" aria-label="Increase quantity">+</button>
            <select class="dsize-select" data-cart-size="${escHtml(cartKey)}" aria-label="Change size">
              ${SIZES.map(s => `<option value="${escHtml(s)}" ${s === entry.size ? 'selected' : ''}>${escHtml(s)}</option>`).join('')}
            </select>
          </div>
        </div>
        <button type="button" class="das-remove" data-rm="${escHtml(cartKey)}" aria-label="Remove item">✕</button>
      `);
      body.appendChild(item);
    }

    $$('[data-rm]', body).forEach(b => b.addEventListener('click', () => removeFromCart(b.dataset.rm, 999)));

    $$('[data-cart-qty]', body).forEach(b => b.addEventListener('click', () => {
      const cartKey = b.dataset.cartQty;
      const delta = parseInt(b.dataset.delta, 10);
      const entry = state.cart.get(cartKey);
      if (!entry) return;
      if (delta < 0 && entry.qty <= 1) {
        removeFromCart(cartKey, 999);
        return;
      }
      entry.qty += delta;
      state.cart.set(cartKey, entry);
      saveState();
      SND.add();
      renderCatalog();
      updateCartDrawer();
      updateBundle();
    }));

    $$('[data-cart-size]', body).forEach(sel => sel.addEventListener('change', () => {
      changeCartItemSize(sel.dataset.cartSize, sel.value);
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

  // Populate quick-add dropdowns inside Bundle Builder (all 102 shirts grouped by category!)
  const teeSelect = $('#bundle-picker-tee');
  const sizeSelect = $('#bundle-picker-size');
  if (teeSelect) {
    const catGroups = FILTER_GROUPS.filter(g => g.id !== 'all');
    teeSelect.innerHTML = catGroups.map(g => {
      const items = CATALOG.filter(t => t.filterKey === g.id);
      return `<optgroup label="${escHtml(g.label)} (${items.length} shirts)">
        ${items.map(t => `<option value="${escHtml(t.id)}">${escHtml(t.name)} — $${t.price}</option>`).join('')}
      </optgroup>`;
    }).join('');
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
      <div style="text-align:center;padding:28px 14px;color:rgba(255,255,255,.58);font-size:.86rem;border:1px dashed rgba(255,255,255,.16);border-radius:10px;">
        Your Crew Pack has 0 tees right now. Click any <strong>Load Pack</strong> preset above or add tees from our 102-shirt collection!
      </div>
    `;
  } else {
    for (const [cartKey, entry] of state.cart.entries()) {
      const tee = CATALOG_BY_ID[entry.id];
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
          <button type="button" data-bundle-key="${escHtml(cartKey)}" data-bundle-delta="-1" aria-label="Remove one">−</button>
          <span class="qty-val">${entry.qty}</span>
          <button type="button" data-bundle-key="${escHtml(cartKey)}" data-bundle-delta="1" aria-label="Add one">+</button>
        </div>
      `);
      list.appendChild(item);
    }

    $$('[data-bundle-key]', list).forEach(btn => {
      btn.addEventListener('click', () => {
        const cartKey = btn.dataset.bundleKey;
        const delta = parseInt(btn.dataset.bundleDelta, 10);
        const entry = state.cart.get(cartKey);
        if (!entry) return;
        if (delta < 0 && entry.qty <= 1) {
          removeFromCart(cartKey, 999);
          return;
        }
        entry.qty += delta;
        state.cart.set(cartKey, entry);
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
  const progressPct = Math.min(100, Math.round((count / 5) * 100));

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
  if (meter) meter.style.width = `${progressPct}%`;
  const meterBar = $('#bundle-meter-bar');
  if (meterBar) meterBar.setAttribute('aria-valuenow', String(progressPct));

  const meterLabel = $('#bundle-meter-label');
  if (meterLabel) {
    meterLabel.textContent = count >= 5
      ? 'Maximum 25% Crew Bundle Discount Unlocked!'
      : count >= 3
        ? `15% Discount Active — ${5 - count} tee${5 - count !== 1 ? 's' : ''} away from 25% OFF!`
        : `${count}/3 tees toward 15% OFF (${count}/5 toward 25% OFF)`;
  }
}

/* ── Quick View Modal (Native <dialog>) ──────────────────── */
function openQuickView(id) {
  const tee = CATALOG_BY_ID[id];
  if (!tee) return;
  state.selectedId = id;
  state.qvPreviewGraphic = tee.graphic;
  state.qvPreviewView = 'front';

  renderQuickViewContent();
  showModalDialog($('#quickview'));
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
  if ($('#qv-role')) $('#qv-role').textContent = `${tee.role} (${tee.cat})`;
  if ($('#qv-fit')) $('#qv-fit').textContent = tee.fit;
  if ($('#qv-price')) $('#qv-price').textContent = `$${tee.price}`;
  if ($('#qv-desc')) $('#qv-desc').textContent = tee.desc || '230 GSM heavyweight combed cotton streetwear tee.';

  const sizeSel = $('#qv-size-select');
  if (sizeSel) {
    const defSize = defaultSizeForTee(tee);
    sizeSel.innerHTML = SIZES.map(s => `<option value="${escHtml(s)}" ${s === defSize ? 'selected' : ''}>${escHtml(s)}</option>`).join('');
  }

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

  // All 3 Official Colorways for this design!
  const cwList = $('#qv-colorway-list');
  if (cwList) {
    cwList.innerHTML = COLORWAY_OPTIONS.map(c => {
      const targetSkuId = tee.designId ? `${tee.designId}-${c.slug}` : tee.id;
      return `
        <label class="attr">
          <input type="radio" name="qv-colorway" value="${escHtml(targetSkuId)}" ${c.id === tee.colorway ? 'checked' : ''}>
          <span style="width:14px;height:14px;border-radius:50%;background:${c.swatchHex};border:2px solid ${c.ringHex};flex-shrink:0;"></span>
          <span><strong>${escHtml(c.label)}</strong> <span class="sub">— ${escHtml(c.short)}</span></span>
        </label>
      `;
    }).join('');
    $$('input[name="qv-colorway"]', cwList).forEach(r => r.addEventListener('change', () => {
      if (r.value !== state.selectedId && CATALOG_BY_ID[r.value]) {
        state.selectedId = r.value;
        const nextTee = CATALOG_BY_ID[r.value];
        if (nextTee.designId) state.selectedColorByDesign.set(nextTee.designId, nextTee.colorwaySlug);
        SND.flip();
        renderQuickViewContent();
        renderCatalog();
      }
    }));
  }

  const graphicList = $('#qv-graphic-list');
  if (graphicList) {
    graphicList.innerHTML = GRAPHIC_STYLES.map(g => `
      <label class="attr">
        <input type="radio" name="qv-graphic" value="${escHtml(g.id)}" ${g.id === (state.qvPreviewGraphic || tee.graphic) ? 'checked' : ''}>
        <strong>${escHtml(g.label)}</strong>
      </label>
    `).join('');
    $$('input[name="qv-graphic"]', graphicList).forEach(r => r.addEventListener('change', () => {
      state.qvPreviewGraphic = r.value;
      renderQuickViewContent();
    }));
  }

  const rmBtn = $('#qv-remove');
  const inBag = getQtyInCartForTee(id) > 0;
  if (rmBtn) rmBtn.style.display = inBag ? 'inline-flex' : 'none';
}

function closeQuickView() {
  closeModalDialog($('#quickview'));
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
    colorway: baseObj.id === 'black' ? 'OG Black & Silver' : baseObj.id === 'petrol' ? 'Petrol Electric Cyan' : 'Pink Camo Graffiti Pop',
    colorwaySlug: baseObj.id === 'camo' ? 'pinkcamo' : baseObj.id === 'petrol' ? 'cyan' : 'og',
    graphic: styleObj.id,
    baseHex: baseObj.hex,
    accentHex: styleObj.color,
    badgeText: tagText,
    backHeadline: `${role.toUpperCase()} · ${tagText.toUpperCase()}`,
  };

  graphicContainer.innerHTML = renderShirtSVG(
    customTee,
    state.studioView === 'back',
    { baseHex: baseObj.hex, accentHex: styleObj.color, graphic: styleObj.id, role, tagText }
  );
}

function addCustomStudioTeeToCart() {
  const { baseObj, styleObj, role, size, tagText } = getStudioConfig();
  const customId = `custom-${baseObj.id}-${styleObj.id}-${role.toLowerCase().replace(/[^a-z0-9]/g, '')}-${tagText.toLowerCase().replace(/[^a-z0-9]/g, '')}`;
  const customTee = {
    id: customId,
    isCustom: true,
    cat: 'Custom',
    role,
    line: 'Spray Lab Custom',
    baseName: `Spray Lab: ${styleObj.label} (${role})`,
    name: `Spray Lab: ${styleObj.label} (${role})`,
    fit: 'Custom 230 GSM Street Fit',
    colorway: `${baseObj.name} · ${tagText}`,
    colorwaySlug: baseObj.id === 'camo' ? 'pinkcamo' : baseObj.id === 'petrol' ? 'cyan' : 'og',
    colorwayShort: baseObj.name,
    graphic: styleObj.id,
    baseHex: baseObj.hex,
    accentHex: styleObj.color,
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
  if ($('#hero-mini-drip')) $('#hero-mini-drip').src = state.brandImages['drip-logo'];
  if ($('#hero-mini-wordmark')) $('#hero-mini-wordmark').src = state.brandImages['wordmark'];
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
      if (state.artOverlay) renderCatalog();
      SND.add();
      toast(`Loaded custom brand artwork into ${slot}: ${file.name}`, 'success', '🎨');
    };
    reader.readAsDataURL(file);
  });
}

function initHeroUpload() {
  const zone = $('#hero-upload');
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

  $$('[data-upload-slot]').forEach(btn => {
    btn.addEventListener('click', () => {
      pendingSlot = btn.dataset.uploadSlot;
      input.click();
    });
  });

  $$('[data-try-art]').forEach(btn => {
    btn.addEventListener('click', () => {
      const styleId = btn.dataset.tryArt;
      const radio = $(`input[name="style"][value="${styleId}"]`);
      if (radio) radio.checked = true;
      state.studioView = 'front';
      $$('#studio-view-toggle .view-btn').forEach(b => b.classList.toggle('active', b.dataset.studioView === 'front'));
      applyCustomizer();
      $('#spray-lab')?.scrollIntoView({ behavior: 'smooth' });
      toast('Loaded graphic into Spray Lab Studio!', 'info', '✦');
    });
  });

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

/* ── Size Guide Modal (Native <dialog>) ──────────────────── */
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
  showModalDialog(guide);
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
    <button type="button" class="sg-close" id="checkout-close" aria-label="Close checkout">✕</button>
    <h2 style="font-family:var(--font-display);color:var(--volt);font-size:1.4rem;">✦ Low Life Legends™ Checkout</h2>
    <p style="color:rgba(255,255,255,.72);font-size:.86rem;margin-top:4px;">
      Review your crew pack below to complete your order and generate your serialized care-tag authentication.
    </p>
    <div style="margin:16px 0;padding:14px;background:rgba(255,255,255,.04);border-radius:10px;border:1px solid rgba(255,255,255,.12);max-height:190px;overflow-y:auto;">
      ${Array.from(state.cart.values()).map((entry) => {
        const t = CATALOG_BY_ID[entry.id];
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

  showModalDialog(modal);

  $('#checkout-close', panel)?.addEventListener('click', () => closeModalDialog(modal));
  $('#checkout-form', panel)?.addEventListener('submit', (e) => {
    e.preventDefault();
    SND.cash();
    panel.innerHTML = `
      <button type="button" class="sg-close" id="checkout-done-close" aria-label="Close confirmation">✕</button>
      <div style="text-align:center;padding:18px 10px;">
        <div style="font-size:3rem;">👑</div>
        <h2 style="font-family:var(--font-display);color:var(--volt);font-size:1.6rem;margin-top:8px;">ORDER CONFIRMED, LEGEND!</h2>
        <p style="color:rgba(255,255,255,.82);margin-top:8px;font-size:.95rem;">
          Your <strong>${totalCount}-Tee Diabetic Dripwear™ Pack</strong> is locked in at <strong>97 mg/dL</strong> perfection.
        </p>
        <div style="margin:18px auto;padding:14px;max-width:420px;background:var(--ink);border:1.5px dashed var(--cyan);border-radius:10px;font-family:var(--font-nerd);">
          <div style="color:var(--cyan);font-size:.75rem;">AUTHENTIC WOVEN NECK SERIAL</div>
          <div style="color:var(--volt);font-size:1.2rem;font-weight:900;margin-top:4px;">${serial}</div>
          <div style="color:rgba(255,255,255,.68);font-size:.78rem;margin-top:4px;">Total Charged: $${finalTotal.toFixed(2)}</div>
        </div>
        <button type="button" class="btn primary" id="checkout-finish-btn">Back to Storefront</button>
      </div>
    `;
    state.cart.clear();
    saveState();
    renderCatalog();
    updateCartDrawer();
    updateBundle();

    $('#checkout-done-close', panel)?.addEventListener('click', () => closeModalDialog(modal));
    $('#checkout-finish-btn', panel)?.addEventListener('click', () => closeModalDialog(modal));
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
    renderRosterMatrix();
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
        const isOpen = nav.classList.toggle('open');
        hamburger.setAttribute('aria-expanded', String(isOpen));
      });
      $$('a', nav).forEach(a => a.addEventListener('click', () => {
        nav.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
      }));
    }

    // Hero Quick-Jump Crew Pills
    $$('[data-jump-filter]').forEach(pill => {
      pill.addEventListener('click', () => {
        setCategoryFilter(pill.dataset.jumpFilter);
      });
    });

    // Quick View <dialog> events (light dismiss + buttons)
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
      for (const [k, entry] of Array.from(state.cart.entries())) {
        if (entry.id === state.selectedId) state.cart.delete(k);
      }
      saveState();
      SND.remove();
      renderCatalog();
      updateCartDrawer();
      updateBundle();
      closeQuickView();
      toast('Removed item from Drip Bag.', 'info', '↺');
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

    // Cart Drawer & Mobile Quick-Cart Bar & Promo Code
    $('#cart-btn')?.addEventListener('click', (e) => {
      e.preventDefault();
      openCart();
    });
    $('#mcb-open')?.addEventListener('click', openCart);
    $('#drawer-overlay')?.addEventListener('click', closeCart);
    $('#drawer-close')?.addEventListener('click', closeCart);
    $('#checkout-btn')?.addEventListener('click', openCheckoutModal);
    $('#checkout-modal')?.addEventListener('click', (e) => {
      if (e.target === e.currentTarget) closeModalDialog(e.currentTarget);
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

    // Display Mode Toggle: 34 Designs (3 Colors) vs All 102 Shirts
    $$('#display-mode-toggle .view-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        $$('#display-mode-toggle .view-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.displayMode = btn.dataset.display || 'grouped';
        SND.flip();
        renderCatalog();
      });
    });

    // Official Art Overlay Print Toggle
    $('#art-overlay-toggle')?.addEventListener('click', (e) => {
      state.artOverlay = !state.artOverlay;
      e.currentTarget.setAttribute('aria-pressed', String(state.artOverlay));
      e.currentTarget.textContent = state.artOverlay ? '✦ Art Print: Official Logo' : '✦ Art Print: Vector';
      SND.flip();
      renderCatalog();
      applyCustomizer();
    });

    // Catalog Filter Tabs
    $$('#filt-tabs .filt-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        setCategoryFilter(tab.dataset.filter || 'all');
      });
    });

    // Footer filter links
    $$('[data-footer-filter]').forEach(link => {
      link.addEventListener('click', () => {
        setCategoryFilter(link.dataset.footerFilter);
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
    $$('.catalog-toolbar [data-view]').forEach(b => b.addEventListener('click', () => {
      $$('.catalog-toolbar [data-view]').forEach(x => x.classList.remove('active'));
      b.classList.add('active');
      state.viewMode = b.dataset.view || 'front';
      state.flippedCards.clear();
      SND.flip();
      renderCatalog();
    }));

    // Size Guide <dialog>
    $('#size-guide-open')?.addEventListener('click', () => openSizeGuide('adults'));
    $('.sg-nav')?.addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (btn && btn.dataset.cat) openSizeGuide(btn.dataset.cat);
    });
    $('#sg-close')?.addEventListener('click', () => closeModalDialog($('#size-guide')));
    $('#size-guide')?.addEventListener('click', (e) => {
      if (e.target === e.currentTarget) closeModalDialog(e.currentTarget);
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
        toast('VIP Drop & Restock Alerts subscribed — all 102 shirts live!', 'success', '🔔');
        return;
      }
      if (Notification.permission === 'default') {
        const perm = await Notification.requestPermission();
        toast(perm === 'granted' ? 'Drop & Restock notifications enabled!' : 'VIP Alerts active in-app.', 'success', '🔔');
      } else {
        toast('Drop & Restock alerts are active — all 102 shirts in stock!', 'success', '🔔');
      }
    });

    // Escape closes cart drawer (native <dialog> handles its own Escape!)
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeCart();
      }
    });
  });
}
