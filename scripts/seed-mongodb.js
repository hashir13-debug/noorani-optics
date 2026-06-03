// Updates MongoDB products with correct category tags from scraped ainak.pk data
// Also adds missing products from fallback into MongoDB
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env.local') });

const mongoose = require('mongoose');
const fs = require('fs');

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/ainak';
console.log('Connecting to:', MONGO_URI.replace(/\/\/[^:]+:[^@]+@/, '//***:***@'));

// Product schema (minimal for this script)
const productSchema = new mongoose.Schema({
  name: String,
  slug: { type: String, unique: true },
  price: Number,
  salePrice: Number,
  images: [String],
  brand: String,
  isFeatured: Boolean,
  isActive: Boolean,
  tags: [String],
  stock: { type: Number, default: 10 },
  description: { type: String, default: '' },
  gender: { type: String, default: 'unisex' },
}, { timestamps: true });

async function main() {
  await mongoose.connect(MONGO_URI);
  console.log('Connected to MongoDB');

  const Product = mongoose.model('Product', productSchema);

  // Load scraped category data
  const scrapedPath = path.join(__dirname, '..', 'scraped', 'ainak-categories.json');
  if (!fs.existsSync(scrapedPath)) {
    console.error('Run scripts/scrape-ainak.js first!');
    process.exit(1);
  }

  const scraped = JSON.parse(fs.readFileSync(scrapedPath, 'utf8'));
  const sunSlugs = new Set((scraped.sunglasses || []).map(p => p.slug));
  const eyeSlugs = new Set((scraped.eyeglasses || []).map(p => p.slug));
  const contactSlugs = new Set((scraped['contact-lenses'] || []).map(p => p.slug));
  const photochromicSlugs = new Set((scraped.photochromic || []).map(p => p.slug));

  console.log(`Category data: ${sunSlugs.size} sunglasses, ${eyeSlugs.size} eyeglasses, ${contactSlugs.size} contact-lenses`);

  // Get all MongoDB products
  const allProducts = await Product.find({}).lean();
  console.log(`Found ${allProducts.length} products in MongoDB`);

  let updated = 0;
  let sunCount = 0, eyeCount = 0, contactCount = 0, otherCount = 0;

  for (const p of allProducts) {
    const slug = p.slug;
    let newTags = [...(p.tags || [])];

    // Determine correct category
    let category = null;
    if (sunSlugs.has(slug)) { category = 'sunglasses'; sunCount++; }
    else if (eyeSlugs.has(slug)) { category = 'eyeglasses'; eyeCount++; }
    else if (contactSlugs.has(slug)) { category = 'contact-lenses'; contactCount++; }
    else if (photochromicSlugs.has(slug)) { category = 'photochromic'; }
    else { otherCount++; }

    if (category) {
      // Remove old category tags
      newTags = newTags.filter(t => !['sunglasses','eyeglasses','contact-lenses','photochromic'].includes(t));
      // Add correct category tag at start
      newTags.unshift(category);

      // Update in MongoDB
      await Product.updateOne({ slug }, { $set: { tags: newTags, isActive: true } });
      updated++;
    }
  }

  console.log(`\nUpdated ${updated} products in MongoDB:`);
  console.log(`  Sunglasses: ${sunCount}`);
  console.log(`  Eyeglasses: ${eyeCount}`);
  console.log(`  Contact lenses: ${contactCount}`);
  console.log(`  Not in scraped categories: ${otherCount}`);

  // Load fallback products and add missing ones to MongoDB
  const fallbackText = fs.readFileSync(path.join(__dirname, '..', 'src', 'lib', 'fallback-products.ts'), 'utf8');

  // Parse fallback products
  const productRegex = /\{ _id: "([^"]+)", name: "([^"]+)", slug: "([^"]+)", price: (\d+)(?:, salePrice: (\d+))?, images: \[([^\]]+)\], brand: "([^"]*)", isFeatured: (true|false), tags: \[([^\]]*)\] \}/g;
  const fallbackProducts = [];
  let match;
  while ((match = productRegex.exec(fallbackText)) !== null) {
    const [_, _id, name, slug, price, salePrice, images, brand, isFeatured, tags] = match;
    fallbackProducts.push({
      slug,
      name,
      price: parseInt(price),
      salePrice: salePrice ? parseInt(salePrice) : null,
      images: images.trim().replace(/^"|"$/g, '').split('","').map(s => s.replace(/"/g, '')),
      brand,
      isFeatured: isFeatured === 'true',
      tags: tags ? tags.split(',').map(t => t.trim().replace(/"/g, '')).filter(Boolean) : [],
      isActive: true,
    });
  }

  console.log(`\nFallback has ${fallbackProducts.length} products`);

  // Find which fallback products are not in MongoDB
  const mongoSlugs = new Set(allProducts.map(p => p.slug));
  const missingFromMongo = fallbackProducts.filter(p => !mongoSlugs.has(p.slug));
  console.log(`Missing from MongoDB: ${missingFromMongo.length}`);

  if (missingFromMongo.length > 0) {
    console.log('Adding missing products to MongoDB...');
    let added = 0;
    for (const p of missingFromMongo) {
      try {
        await Product.create({
          name: p.name,
          slug: p.slug,
          price: p.price,
          salePrice: p.salePrice || undefined,
          images: p.images,
          brand: p.brand || '',
          isFeatured: p.isFeatured,
          isActive: true,
          tags: p.tags,
          stock: 10,
          description: '',
          gender: 'unisex',
        });
        added++;
      } catch (e) {
        // Skip duplicates
      }
    }
    console.log(`Added ${added} new products to MongoDB`);
  }

  // Verify final counts
  const finalTotal = await Product.countDocuments({});
  const finalSun = await Product.countDocuments({ tags: 'sunglasses' });
  const finalEye = await Product.countDocuments({ tags: 'eyeglasses' });
  const finalContact = await Product.countDocuments({ tags: 'contact-lenses' });

  console.log(`\n=== Final MongoDB counts ===`);
  console.log(`Total products: ${finalTotal}`);
  console.log(`Sunglasses: ${finalSun}`);
  console.log(`Eyeglasses: ${finalEye}`);
  console.log(`Contact lenses: ${finalContact}`);

  await mongoose.disconnect();
  console.log('\nDone! MongoDB updated successfully.');
}

main().catch(err => { console.error(err); process.exit(1); });
