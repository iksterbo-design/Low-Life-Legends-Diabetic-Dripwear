#!/usr/bin/env node
/**
 * Low Life Legends™ — Diabetic Dripwear CI Sanity Checker
 * Validates JS modules, 33-tee catalog integrity, HTML tag balance, and brand assets.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

// 1. Load modules
require(path.join(ROOT, 'js', 'store.js'));
require(path.join(ROOT, 'js', 'app.js'));

if (!Array.isArray(globalThis.CATALOG) || globalThis.CATALOG.length !== 33) {
  console.error(`FAIL: Expected 33 tees in CATALOG, got ${globalThis.CATALOG && globalThis.CATALOG.length}`);
  process.exit(1);
}
console.log(`✓ JS modules loaded & verified (${globalThis.CATALOG.length} tees in catalog)`);

// 2. Check HTML sanity & ensure zero unrendered template literals
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
if (html.includes('${')) {
  console.error('FAIL: Found raw unrendered ${...} template literal in index.html');
  process.exit(1);
}

const tags = ['div', 'section', 'button', 'script', 'svg', 'span', 'ul', 'li', 'a', 'header', 'footer', 'select', 'option', 'article', 'main', 'aside'];
for (const tag of tags) {
  const openCount = (html.match(new RegExp(`<${tag}[>\\s]`, 'g')) || []).length;
  const closeCount = (html.match(new RegExp(`</${tag}>`, 'g')) || []).length;
  if (openCount !== closeCount) {
    console.error(`FAIL: Tag mismatch for <${tag}>: open=${openCount}, close=${closeCount}`);
    process.exit(1);
  }
}
console.log('✓ index.html tag balance & template literal check passed');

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
