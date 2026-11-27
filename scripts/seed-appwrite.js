#!/usr/bin/env node
// ============================================================
// Savor of Baltistan — Appwrite Product Seed Script
// ============================================================
// Reads VITE_APPWRITE_* from .env and populates the products
// collection with the 12 authentic Savor of Baltistan products.
// Usage:  node scripts/seed-appwrite.js
// ============================================================

const fs = require('fs');
const path = require('path');

// ── Parse .env manually (no extra deps) ───────────────────────
function loadEnv() {
  const envPath = path.resolve(__dirname, '..', '.env');
  if (!fs.existsSync(envPath)) {
    console.error('❌  .env file not found at', envPath);
    process.exit(1);
  }
  const lines = fs.readFileSync(envPath, 'utf-8').split('\n');
  const env = {};
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const idx = line.indexOf('=');
    if (idx === -1) continue;
    env[line.slice(0, idx).trim()] = line.slice(idx + 1).trim();
  }
  return env;
}

const env = loadEnv();

const ENDPOINT   = env.VITE_APPWRITE_ENDPOINT            || 'https://cloud.appwrite.io/v1';
const PROJECT_ID = env.VITE_APPWRITE_PROJECT_ID           || '';
const DATABASE_ID = env.VITE_APPWRITE_DATABASE_ID         || '';
const COLLECTION  = env.VITE_APPWRITE_PRODUCTS_COLLECTION_ID || 'products';

if (!PROJECT_ID || !DATABASE_ID) {
  console.error('❌  VITE_APPWRITE_PROJECT_ID and VITE_APPWRITE_DATABASE_ID must be set in .env');
  console.error('   Current values → PROJECT_ID:', JSON.stringify(PROJECT_ID), ' DATABASE_ID:', JSON.stringify(DATABASE_ID));
  process.exit(1);
}

console.log('🔗  Appwrite endpoint :', ENDPOINT);
console.log('📁  Project           :', PROJECT_ID);
console.log('🗄️  Database          :', DATABASE_ID);
console.log('📦  Collection        :', COLLECTION);
console.log();

// ── 12 Authentic Products ─────────────────────────────────────
const PRODUCTS = [
  { name: 'Pure Himalayan Shilajit',  slug: 'shilajit',           price: 3500, category: 'Flagship',              unit: '20g',   stock_quantity: 50,  description: 'Genuine resin sourced from the high-altitude rocks of Gilgit-Baltistan. Rich in fulvic acid and 85+ minerals. Lab-tested for purity.' },
  { name: 'Shamdun',                  slug: 'shamdun',            price: 1600, category: 'Local Healing Herbs',    unit: '100g',  stock_quantity: 40,  description: 'A traditional Balti herb used for centuries to support digestion, boost immunity, and enhance overall vitality.' },
  { name: 'Teri',                     slug: 'teri',               price: 1600, category: 'Local Healing Herbs',    unit: '100g',  stock_quantity: 40,  description: 'A prized medicinal herb from the valleys of Baltistan, known for its anti-inflammatory and healing properties.' },
  { name: 'Makhoting',                slug: 'makhoting',          price: 1500, category: 'Local Healing Herbs',    unit: '100g',  stock_quantity: 40,  description: 'Wild-harvested Balti herb traditionally used for respiratory health and natural detoxification.' },
  { name: 'Premium Apricot',          slug: 'premium-apricot',    price: 1200, category: 'Dry Fruits & Nuts',      unit: '500g',  stock_quantity: 100, description: 'Sun-dried organic apricots from Baltistan — naturally sweet, nutrient-rich, and free from preservatives.' },
  { name: 'Premium Walnut',           slug: 'premium-walnut',     price: 1800, category: 'Dry Fruits & Nuts',      unit: '500g',  stock_quantity: 80,  description: 'Hand-cracked Gilgit-Baltistan walnuts, packed with omega-3 fatty acids and antioxidants.' },
  { name: 'Premium Almond',           slug: 'premium-almond',     price: 2200, category: 'Dry Fruits & Nuts',      unit: '500g',  stock_quantity: 80,  description: 'Crunchy, naturally grown almonds from the mountains of Baltistan. Perfect for snacking or adding to desserts.' },
  { name: 'Premium Pistachio',        slug: 'premium-pistachio',  price: 2800, category: 'Dry Fruits & Nuts',      unit: '500g',  stock_quantity: 60,  description: 'Premium pistachios sourced from select farms — rich flavor, vibrant color, and superior quality.' },
  { name: 'Premium Fig',              slug: 'premium-fig',        price: 1500, category: 'Dry Fruits & Nuts',      unit: '500g',  stock_quantity: 70,  description: 'Naturally dried figs from Baltistan — a delicious source of dietary fiber, iron, and calcium.' },
  { name: 'Premium Apricot Kernel',   slug: 'apricot-kernel',     price: 900,  category: 'Dry Fruits & Nuts',      unit: '500g',  stock_quantity: 90,  description: 'Nutrient-dense apricot kernels with a subtle almond-like taste. Rich in vitamin B17 and healthy fats.' },
  { name: 'Pure Apricot Oil',         slug: 'apricot-oil',        price: 1800, category: 'Natural Oils & Sweets',  unit: '100ml', stock_quantity: 60,  description: 'Cold-pressed apricot kernel oil — a traditional Balti beauty and cooking essential. 100 % natural, no additives.' },
  { name: 'Organic Honey',            slug: 'organic-honey',      price: 2500, category: 'Natural Oils & Sweets',  unit: '500g',  stock_quantity: 50,  description: 'Wild mountain honey harvested from the pristine valleys of Gilgit-Baltistan. Pure, unprocessed, and naturally crystallizing.' },
];

// ── Helpers ───────────────────────────────────────────────────
function apiUrl(path) {
  return `${ENDPOINT}/databases/${DATABASE_ID}/collections/${COLLECTION}${path}`;
}

function headers() {
  return {
    'Content-Type': 'application/json',
    'X-Appwrite-Project': PROJECT_ID,
  };
}

function generateId() {
  // 20-char alphanumeric id compatible with Appwrite
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let id = '';
  for (let i = 0; i < 20; i++) id += chars[Math.floor(Math.random() * chars.length)];
  return id;
}

// ── Main ──────────────────────────────────────────────────────
async function main() {
  // 1. Check if the collection already has documents
  console.log('🔍  Checking if products collection is empty…');
  const listUrl = apiUrl('/documents?queries[]=' + encodeURIComponent('limit(1)'));
  const listRes = await fetch(listUrl, { headers: headers() });

  if (!listRes.ok) {
    const body = await listRes.text();
    console.error(`❌  Failed to list documents (HTTP ${listRes.status})`);
    console.error(body);
    if (listRes.status === 401 || listRes.status === 403) {
      console.error('\n⚠️  Permission denied. Please go to your Appwrite Console:');
      console.error('   1. Open Database → ' + DATABASE_ID + ' → Collection → ' + COLLECTION);
      console.error('   2. Go to the "Settings" tab → "Permissions"');
      console.error('   3. Add a role "Any" with "Read" and "Create" permissions');
      console.error('   4. Re-run this script: node scripts/seed-appwrite.js');
    }
    process.exit(1);
  }

  const listData = await listRes.json();
  if (listData.total > 0) {
    console.log(`✅  Collection already has ${listData.total} document(s). Skipping seed.`);
    console.log('   To re-seed, delete existing documents first.');
    return;
  }

  // 2. Insert all 12 products
  console.log('🌱  Seeding ' + PRODUCTS.length + ' products…\n');
  let success = 0;
  let failed = 0;

  for (const product of PRODUCTS) {
    const docId = generateId();
    const createUrl = apiUrl('/documents');
    const payload = {
      documentId: docId,
      data: {
        name: product.name,
        slug: product.slug,
        price: product.price,
        category: product.category,
        unit: product.unit,
        stock_quantity: product.stock_quantity,
        description: product.description,
        in_stock: true,
      },
    };

    const res = await fetch(createUrl, {
      method: 'POST',
      headers: headers(),
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      success++;
      console.log(`   ✓  ${product.name} (${product.price} PKR / ${product.unit})`);
    } else {
      failed++;
      const errBody = await res.text();
      console.error(`   ✗  ${product.name} — HTTP ${res.status}: ${errBody}`);
      if (res.status === 401 || res.status === 403) {
        console.error('\n⚠️  Permission denied on Create. Please go to Appwrite Console:');
        console.error('   Database → ' + DATABASE_ID + ' → Collection → ' + COLLECTION + ' → Settings → Permissions');
        console.error('   Add role "Any" with "Create" permission, then re-run this script.');
        process.exit(1);
      }
    }
  }

  console.log(`\n🏁  Done! ${success} created, ${failed} failed.`);
}

main().catch((err) => {
  console.error('❌  Unexpected error:', err);
  process.exit(1);
});
