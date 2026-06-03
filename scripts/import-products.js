/**
 * Imports scraped products from ainak.pk into MongoDB
 * Run AFTER scrape-ainak.js completes:
 *   node scripts/import-products.js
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

function detectGender(name, category, tags) {
  const text = `${name} ${category} ${tags?.join(' ')}`.toLowerCase();
  if (text.includes('women') || text.includes('girl') || text.includes('ladies') || text.includes('female')) return 'women';
  if (text.includes('men') || text.includes('boy') || text.includes('male') || text.includes('gents')) return 'men';
  return 'unisex';
}

function detectShape(name, attrs) {
  const text = (name + ' ' + JSON.stringify(attrs)).toLowerCase();
  if (text.includes('aviator')) return 'aviator';
  if (text.includes('wayfarer')) return 'wayfarer';
  if (text.includes('round') || text.includes('circle')) return 'round';
  if (text.includes('cat')) return 'cat-eye';
  if (text.includes('oval')) return 'oval';
  if (text.includes('square')) return 'square';
  return 'rectangular';
}

function detectBrand(name, slug) {
  const text = (name + ' ' + slug).toLowerCase();
  const brands = ['ray-ban', 'rayban', 'gucci', 'prada', 'tom-ford', 'hugo-boss', 'versace',
    'oakley', 'police', 'dior', 'burberry', 'carrera', 'mont-blanc', 'maybach',
    'david-beckham', 'ralph', 'emporio-armani', 'giorgio-armani'];
  for (const b of brands) {
    if (text.includes(b.replace('-', ' ')) || text.includes(b)) {
      return b.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
    }
  }
  // Try first word of name
  const firstWord = name.split(' ')[0];
  if (firstWord && firstWord.length > 2 && !/^(black|grey|blue|red|gold|silver|brown|clear|dark|light)/i.test(firstWord)) {
    return firstWord;
  }
  return '';
}

async function main() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB');

  // Create categories
  const categoryDefs = [
    { name: "Men's Eyeglasses", slug: 'mens-eyeglasses', order: 1 },
    { name: "Women's Eyeglasses", slug: 'womens-eyeglasses', order: 2 },
    { name: "Sunglasses", slug: 'sunglasses', order: 3 },
    { name: "Men's Sunglasses", slug: 'mens-sunglasses', order: 4 },
    { name: "Women's Sunglasses", slug: 'womens-sunglasses', order: 5 },
    { name: "Photochromic Glasses", slug: 'photochromic', order: 6 },
  ];

  const catMap = {};
  for (const def of categoryDefs) {
    let cat = await Category.findOne({ slug: def.slug });
    if (!cat) cat = await Category.create({ ...def, isActive: true });
    catMap[def.slug] = cat._id;
  }
  console.log('Categories ready');

  // Load scraped products
  const productsPath = path.join(__dirname, '..', 'scraped', 'products.json');
  if (!fs.existsSync(productsPath)) {
    console.error('products.json not found! Run scrape-ainak.js first.');
    process.exit(1);
  }

  const scraped = JSON.parse(fs.readFileSync(productsPath, 'utf8'));
  console.log(`Importing ${scraped.length} products...`);

  let created = 0, skipped = 0;

  for (const p of scraped) {
    if (!p.name || !p.slug) { skipped++; continue; }

    const existing = await Product.findOne({ slug: p.slug });
    if (existing) { skipped++; continue; }

    // Determine category
    const catName = (p.category || '').toLowerCase();
    let catId = catMap['mens-eyeglasses'];
    if (catName.includes('sunglass')) catId = catMap['sunglasses'];
    else if (catName.includes('photochromic') || catName.includes('transition')) catId = catMap['photochromic'];
    else if (catName.includes('women')) catId = catMap['womens-eyeglasses'];

    const brand = detectBrand(p.name, p.slug);
    const gender = detectGender(p.name, p.category, p.tags);
    const shape = detectShape(p.name, p.attributes);

    // Use local images if available, else original URLs
    const images = (p.localImages?.length ? p.localImages : p.images).slice(0, 5);

    // Price cleanup
    let price = p.price || 0;
    let salePrice = p.salePrice || undefined;
    // ainak.pk prices are in PKR — if price looks like USD (< 500), multiply
    if (price > 0 && price < 500) price = price * 280;
    if (salePrice && salePrice < 500) salePrice = salePrice * 280;

    await Product.create({
      name: p.name,
      slug: p.slug,
      description: p.desc || '',
      price: price || 2500,
      salePrice: salePrice,
      images,
      category: catId,
      brand,
      frameShape: shape,
      material: p.attributes?.Material || p.attributes?.Frame || '',
      gender,
      stock: 10,
      sku: p.sku || p.slug,
      tags: p.tags || [],
      isFeatured: brand ? ['Ray-Ban', 'Gucci', 'Prada', 'Tom Ford'].includes(brand) : false,
      isActive: true,
    });
    created++;
    if (created % 10 === 0) console.log(`  Imported ${created}...`);
  }

  console.log(`\n✅ Import complete!`);
  console.log(`  Created: ${created}`);
  console.log(`  Skipped: ${skipped}`);
  process.exit(0);
}

main().catch(err => { console.error(err); process.exit(1); });
