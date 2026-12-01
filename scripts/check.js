#!/usr/bin/env node
/**
 * Low Life Legends™ — Diabetic Dripwear CI Sanity Checker (v3 · 102 Shirts)
 * Validates JS modules, exact 102-shirt / 34-design × 3-colorway catalog integrity,
 * HTML tag balance, and required brand/PWA assets.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

// 1. Load modules
require(path.join(ROOT, 'js', 'store.js'));
require(path.join(ROOT, 'js', 'app.js'));

if (!Array.isArray(globalThis.DESIGN_LINES) || globalThis.DESIGN_LINES.length !== 34) {
  console.error(`FAIL: Expected 34 signature designs in DESIGN_LINES, got ${globalThis.DESIGN_LINES && globalThis.DESIGN_LINES.length}`);
  process.exit(1);
}
if (!Array.isArray(globalThis.COLORWAY_OPTIONS) || globalThis.COLORWAY_OPTIONS.length !== 3) {
  console.error(`FAIL: Expected 3 colorways in COLORWAY_OPTIONS, got ${globalThis.COLORWAY_OPTIONS && globalThis.COLORWAY_OPTIONS.length}`);
  process.exit(1);
}
if (!Array.isArray(globalThis.CATALOG) || globalThis.CATALOG.length !== 102) {
  console.error(`FAIL: Expected 102 shirts in CATALOG, got ${globalThis.CATALOG && globalThis.CATALOG.length}`);
  process.exit(1);
}

// Verify exact client category counts
const expectedCounts = {
  adults: 9,
  kids: 9,
  teens: 9,
  siblings: 12,
  grandparents: 6,
  family: 12,
  'husband-bf': 12,
  'wife-gf': 12,
  parents: 21,
};
for (const [key, expected] of Object.entries(expectedCounts)) {
  const actual = globalThis.CATALOG.filter(t => t.filterKey === key).length;
  if (actual !== expected) {
    console.error(`FAIL: Category "${key}" expected ${expected} shirts, got ${actual}`);
    process.exit(1);
  }
}

// Verify all Bundle Preset item IDs exist in CATALOG_BY_ID
for (const preset of globalThis.BUNDLE_PRESETS) {
  for (const it of preset.items) {
    if (!globalThis.CATALOG_BY_ID[it.id]) {
      console.error(`FAIL: Bundle preset "${preset.id}" references missing SKU "${it.id}"`);
      process.exit(1);
    }
  }
}
console.log(`✓ JS modules loaded & verified (${globalThis.DESIGN_LINES.length} designs × 3 colorways = ${globalThis.CATALOG.length} shirts, all 9 category counts exact)`);

// 2. Check HTML sanity & ensure zero unrendered template literals
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
if (html.includes('${')) {
  console.error('FAIL: Found raw unrendered ${...} template literal in index.html');
  process.exit(1);
}

const tags = ['div', 'section', 'button', 'script', 'svg', 'span', 'ul', 'li', 'a', 'header', 'footer', 'select', 'option', 'article', 'main', 'aside', 'dialog'];
for (const tag of tags) {
  const openCount = (html.match(new RegExp(`<${tag}[>\\s]`, 'g')) || []).length;
  const closeCount = (html.match(new RegExp(`</${tag}>`, 'g')) || []).length;
  if (openCount !== closeCount) {
    console.error(`FAIL: Tag mismatch for <${tag}>: open=${openCount}, close=${closeCount}`);
    process.exit(1);
  }
}
console.log('✓ index.html tag balance (including <dialog>) & template literal check passed');

// 3. Check Brand Assets & PWA Icons
const requiredFiles = [
  'css/styles.css',
  'js/store.js',
  'js/app.js',
  'assets/brand-assets.js',
  'assets/logo/lil-drip-mascot-crest.png',
  'assets/logo/diabetic-life-drip-logo.png',
  'assets/logo/low-life-legends-arched.png',
  'public/manifest.webmanifest',
  'public/sw.js',
  'public/icons/icon-192.png',
  'public/icons/icon-512.png',
  'public/icons/icon-512-maskable.png',
];

for (const rel of requiredFiles) {
  const full = path.join(ROOT, rel);
  if (!fs.existsSync(full) || fs.statSync(full).size === 0) {
    console.error(`FAIL: Missing or empty required file: ${rel}`);
    process.exit(1);
  }
}
console.log(`✓ All ${requiredFiles.length} required storefront, artwork, and PWA files verified`);
console.log('==> ALL CHECKS PASSED');
