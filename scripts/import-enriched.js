/**
 * Import all scraped products (with real images) into MongoDB
 * Run: node scripts/import-enriched.js
 */
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env.local') });

const ProductSchema = new mongoose.Schema({
  name: String, slug: String, description: String,
  price: Number, salePrice: Number, images: [String],
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
  brand: String, frameShape: String, frameColor: [String],
  material: String, gender: String, stock: Number,
  sku: String, tags: [String], isFeatured: Boolean, isActive: Boolean,
}, { timestamps: true });

const CategorySchema = new mongoose.Schema({
  name: String, slug: String, description: String,
  image: String, isActive: Boolean, order: Number,
}, { timestamps: true });

const Product = mongoose.models.Product || mongoose.model('Product', ProductSchema);
const Category = mongoose.models.Category || mongoose.model('Category', CategorySchema);

function slugify(text) {
  return (text || '').toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]+/g, '').replace(/--+/g, '-').trim();
}

function detectBrand(name, slug) {
  const text = (name + ' ' + slug).toLowerCase();
  const brandMap = {
    'ray-ban': ['ray-ban', 'rayban', 'rb'],
    'gucci': ['gucci', 'gg'],
    'prada': ['prada', 'pr ', 'ps ', 'pr-'],
    'tom ford': ['tom ford', 'tom-ford', 'tf', 'ft'],
    'hugo boss': ['hugo boss', 'hugo-boss'],
    'versace': ['versace'],
    'oakley': ['oakley'],
    'police': ['police'],
    'cartier': ['cartier'],
    'mont blanc': ['mont blanc', 'mont-blanc', 'montblanc', 'mb'],
    'david beckham': ['david beckham', 'david-beckham', 'db1'],
    'moscot': ['moscot', 'lemtosh'],
    'maybach': ['maybach'],
    'carrera': ['carrera'],
    'romy': ['romy'],
    'ember': ['ember'],
    'ralph': ['ralph'],
    'reality': ['reality'],
    'vision': ['vision'],
    'fame': ['fame'],
  };
  for (const [brand, keywords] of Object.entries(brandMap)) {
    if (keywords.some(kw => text.includes(kw))) {
      return brand.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
    }
  }
  return '';
}

function detectShape(name) {
  const text = name.toLowerCase();
  if (text.includes('aviator')) return 'aviator';
  if (text.includes('wayfarer')) return 'wayfarer';
  if (text.includes('round')) return 'round';
  if (text.includes('square')) return 'square';
  if (text.includes('cat')) return 'cat-eye';
  return 'rectangular';
}

function detectGender(name, type) {
  const text = name.toLowerCase();
  if (text.includes('women') || text.includes('ladies')) return 'women';
  if (text.includes('men') || text.includes('gents')) return 'men';
  return 'unisex';
}

async function main() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB');

  // Clear existing products
  await Product.deleteMany({});
  await Category.deleteMany({});
  console.log('Cleared existing products and categories');

  // Create categories
  const catDefs = [
    { name: "Men's Eyeglasses", slug: 'mens-eyeglasses', order: 1 },
    { name: "Women's Eyeglasses", slug: 'womens-eyeglasses', order: 2 },
    { name: 'Sunglasses', slug: 'sunglasses', order: 3 },
    { name: 'Photochromic Glasses', slug: 'photochromic', order: 4 },
    { name: 'Premium Glasses', slug: 'premium', order: 5 },
    { name: 'Ray-Ban', slug: 'ray-ban', order: 6 },
    { name: 'Gucci', slug: 'gucci', order: 7 },
    { name: 'Tom Ford', slug: 'tom-ford', order: 8 },
  ];

  const catMap = {};
  for (const def of catDefs) {
    const cat = await Category.create({ ...def, isActive: true });
    catMap[def.slug] = cat._id;
  }
  console.log('Categories created:', Object.keys(catMap).length);

  // Load enriched products
  const dataPath = path.join(__dirname, '..', 'scraped', 'products-enriched.json');
  if (!fs.existsSync(dataPath)) {
    console.error('products-enriched.json not found! Run get-product-images.js first.');
    process.exit(1);
  }

  const scraped = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
  console.log(`Importing ${scraped.length} products...`);

  const premiumBrands = ['Ray-Ban', 'Gucci', 'Prada', 'Tom Ford', 'Cartier', 'Versace', 'Mont Blanc'];
  let created = 0;
  const seenSlugs = new Set();

  for (const p of scraped) {
    if (!p.slug || seenSlugs.has(p.slug)) continue;
    seenSlugs.add(p.slug);

    const brand = detectBrand(p.name, p.slug);
    const shape = detectShape(p.name);
    const gender = detectGender(p.name, p.type);
    const images = p.images?.length > 0 ? p.images : [];

    // Category mapping
    let catId = catMap['mens-eyeglasses'];
    if (p.type === 'sunglasses') catId = catMap['sunglasses'];
    else if (p.type === 'photochromic') catId = catMap['photochromic'];
    else if (gender === 'women') catId = catMap['womens-eyeglasses'];

    // Price
    let price = p.price || 0;
    let salePrice = p.salePrice > 0 && p.salePrice < price ? p.salePrice : undefined;

    // If price is 0 or too low, set a default based on brand
    if (price === 0) {
      const premiumBrandList = ['gucci', 'prada', 'cartier', 'tom ford', 'versace', 'mont blanc'];
      price = premiumBrandList.some(b => (brand || '').toLowerCase().includes(b)) ? 45000 : 5500;
    }

    await Product.create({
      name: p.name,
      slug: p.slug,
      description: '',
      price,
      salePrice,
      images,
      category: catId,
      brand,
      frameShape: shape,
      gender,
      stock: Math.floor(Math.random() * 20) + 5,
      sku: p.slug,
      tags: [brand?.toLowerCase(), shape, gender].filter(Boolean),
      isFeatured: premiumBrands.includes(brand),
      isActive: true,
    });
    created++;
    if (created % 20 === 0) console.log(`  Imported ${created}...`);
  }

  console.log(`\n✅ Import complete! ${created} products added to MongoDB`);
  console.log('Categories:', Object.keys(catMap).length);
  process.exit(0);
}

main().catch(err => { console.error(err); process.exit(1); });
