// Rebuilds fallback-products.ts with:
// 1. Correct category tags (sunglasses/eyeglasses)
// 2. Missing products that have images
// 3. Products in ainak.pk exact order
const fs = require('fs');
const path = require('path');

const scrapedPath = path.join(__dirname, '..', 'scraped', 'ainak-categories.json');
const fallbackPath = path.join(__dirname, '..', 'src', 'lib', 'fallback-products.ts');
const imageDir = path.join(__dirname, '..', 'public', 'product-images');

const scraped = JSON.parse(fs.readFileSync(scrapedPath, 'utf8'));
const imageFiles = new Set(fs.readdirSync(imageDir));

// Parse price text like "Rs 4,000" or "Rs 4,500"
function parsePrice(text) {
  if (!text) return 5000;
  const m = text.replace(/[^\d]/g, '');
  return parseInt(m) || 5000;
}

// Check if an image exists for a slug
function hasImage(slug) {
  // Check for webp, jpg, jpeg, png
  return imageFiles.has(`${slug}-0.webp`) ||
         imageFiles.has(`${slug}-0.jpg`) ||
         imageFiles.has(`${slug}-0.jpeg`) ||
         imageFiles.has(`${slug}-0.png`);
}

function getImagePath(slug) {
  if (imageFiles.has(`${slug}-0.webp`)) return `/product-images/${slug}-0.webp`;
  if (imageFiles.has(`${slug}-0.jpg`)) return `/product-images/${slug}-0.jpg`;
  if (imageFiles.has(`${slug}-0.jpeg`)) return `/product-images/${slug}-0.jpeg`;
  if (imageFiles.has(`${slug}-0.png`)) return `/product-images/${slug}-0.png`;
  return null;
}

// Extract brand from name
function extractBrand(name) {
  const brands = ['Ray-Ban', 'Ray Ban', 'Rayban', 'Gucci', 'Prada', 'Tom Ford', 'Tommy Hilfiger',
    'Hugo Boss', 'Versace', 'Oakley', 'Cartier', 'Mont Blanc', 'Montblanc', 'Dolce & Gabbana',
    'Louis Vuitton', 'Balenciaga', 'Carrera', 'Lacoste', 'Nike', 'Oliver Peoples',
    'David Beckham', 'Emporio Armani', 'Giorgio Armani', 'Dior', 'Chanel', 'Fendi',
    'Burberry', 'Coach', 'Michael Kors', 'Kate Spade', 'Tiffany', 'Celine',
    'Bottega Veneta', 'Saint Laurent', 'Givenchy', 'Valentino', 'Ferragamo',
    'Persol', 'Moscot', 'Maybach', 'Police', 'Silhouette', 'Lindberg', 'Mykita',
    'Vogue', 'Cavalli', 'Porsche', 'Boss', 'Aigner'];
  const nameLower = name.toLowerCase();
  for (const brand of brands) {
    if (nameLower.includes(brand.toLowerCase())) return brand;
  }
  return '';
}

// Build brand map for isFeatured
const PREMIUM_BRANDS = new Set(['cartier', 'gucci', 'prada', 'louis vuitton', 'balenciaga',
  'dolce & gabbana', 'chanel', 'dior', 'fendi', 'celine', 'bottega veneta',
  'saint laurent', 'givenchy', 'valentino', 'ray-ban', 'ray ban', 'rayban',
  'tom ford', 'versace', 'burberry', 'montblanc', 'mont blanc', 'oliver peoples']);

function isPremium(name, brand) {
  const n = (name + ' ' + brand).toLowerCase();
  return [...PREMIUM_BRANDS].some(b => n.includes(b));
}

// Parse current fallback
const fallbackText = fs.readFileSync(fallbackPath, 'utf8');

// Extract all current products
const productRegex = /\{ _id: "([^"]+)", name: "([^"]+)", slug: "([^"]+)", price: (\d+)(?:, salePrice: (\d+))?, images: \[([^\]]+)\], brand: "([^"]*)", isFeatured: (true|false), tags: \[([^\]]*)\] \}/g;
const currentProducts = new Map(); // slug → product object
let match;
while ((match = productRegex.exec(fallbackText)) !== null) {
  const [_, _id, name, slug, price, salePrice, images, brand, isFeatured, tags] = match;
  currentProducts.set(slug, {
    _id, name, slug,
    price: parseInt(price),
    salePrice: salePrice ? parseInt(salePrice) : undefined,
    images: images.trim(),
    brand,
    isFeatured: isFeatured === 'true',
    tags: tags ? tags.split(',').map(t => t.trim().replace(/"/g, '')).filter(Boolean) : [],
    raw: match[0],
  });
}
console.log(`Parsed ${currentProducts.size} existing products from fallback`);

// Build products in ainak.pk order
const orderedProducts = [];
const addedSlugs = new Set();

function formatProduct(p) {
  const tagsStr = p.tags.map(t => `"${t}"`).join(', ');
  const salePriceStr = p.salePrice ? `, salePrice: ${p.salePrice}` : '';
  return `  { _id: "${p.slug}", name: "${p.name}", slug: "${p.slug}", price: ${p.price}${salePriceStr}, images: ["/product-images/${p.slug}-0.webp"], brand: "${p.brand}", isFeatured: ${p.isFeatured}, tags: [${tagsStr}] }`;
}

function addProduct(slug, tags, categoryTag) {
  if (addedSlugs.has(slug)) return;

  if (currentProducts.has(slug)) {
    // Use existing product but update tags
    const p = { ...currentProducts.get(slug) };
    // Set category tag correctly
    const newTags = [categoryTag];
    for (const t of p.tags) {
      if (t !== 'sunglasses' && t !== 'eyeglasses' && t !== 'contact-lenses' && t !== 'photochromic') {
        newTags.push(t);
      }
    }
    p.tags = newTags;
    orderedProducts.push(p);
  } else if (hasImage(slug)) {
    // Create new product from scraped data
    const scrapedProduct = [...(scraped[categoryTag === 'sunglasses' ? 'sunglasses' : categoryTag === 'eyeglasses' ? 'eyeglasses' : 'contact-lenses'] || [])]
      .find(p => p.slug === slug);
    if (!scrapedProduct) return;

    const price = parsePrice(scrapedProduct.priceText);
    const brand = extractBrand(scrapedProduct.name);
    const featured = isPremium(scrapedProduct.name, brand);
    const productTags = [categoryTag];

    // Add badge-based tags
    if (scrapedProduct.badges) {
      scrapedProduct.badges.forEach(b => {
        const bl = b.toLowerCase();
        if (['polarized', 'premium', 'new', 'hot selling'].includes(bl)) productTags.push(bl);
      });
    }

    orderedProducts.push({
      slug,
      name: scrapedProduct.name,
      price,
      salePrice: undefined,
      brand,
      isFeatured: featured,
      tags: productTags,
    });
  }
  // If no image, skip
  addedSlugs.add(slug);
}

// 1. Add sunglasses in ainak.pk order
console.log('\nOrdering sunglasses (275 from ainak.pk)...');
for (const p of scraped.sunglasses) {
  addProduct(p.slug, ['sunglasses'], 'sunglasses');
}

// 2. Add eyeglasses in ainak.pk order
console.log('Ordering eyeglasses (270 from ainak.pk)...');
for (const p of scraped.eyeglasses) {
  addProduct(p.slug, ['eyeglasses'], 'eyeglasses');
}

// 3. Add contact lenses in ainak.pk order
console.log('Ordering contact-lenses (41 from ainak.pk)...');
for (const p of (scraped['contact-lenses'] || [])) {
  addProduct(p.slug, ['contact-lenses'], 'contact-lenses');
}

// 4. Add remaining fallback products not yet added (uncategorized)
console.log('Adding remaining fallback products...');
for (const [slug, p] of currentProducts) {
  if (!addedSlugs.has(slug)) {
    // Keep original tags as-is
    orderedProducts.push(p);
    addedSlugs.add(slug);
  }
}

console.log(`\nTotal products in new fallback: ${orderedProducts.length}`);
console.log(`  Sunglasses: ${orderedProducts.filter(p => p.tags.includes('sunglasses')).length}`);
console.log(`  Eyeglasses: ${orderedProducts.filter(p => p.tags.includes('eyeglasses')).length}`);
console.log(`  Contact lenses: ${orderedProducts.filter(p => p.tags.includes('contact-lenses')).length}`);
console.log(`  Other: ${orderedProducts.filter(p => !p.tags.includes('sunglasses') && !p.tags.includes('eyeglasses') && !p.tags.includes('contact-lenses')).length}`);

// Generate the new fallback-products.ts
const lines = orderedProducts.map(p => {
  const tagsStr = p.tags.map(t => `"${t}"`).join(', ');
  const salePriceStr = p.salePrice ? `, salePrice: ${p.salePrice}` : '';
  const imgPath = p.images
    ? (typeof p.images === 'string' ? p.images : `"/product-images/${p.slug}-0.webp"`)
    : `"/product-images/${p.slug}-0.webp"`;
  // imgPath might be the raw images string like `"/product-images/foo-0.webp"`
  // or it might be the raw from parsing
  return `  { _id: "${p.slug}", name: "${p.name}", slug: "${p.slug}", price: ${p.price}${salePriceStr}, images: [${imgPath}], brand: "${p.brand || ''}", isFeatured: ${p.isFeatured || false}, tags: [${tagsStr}] }`;
});

const output = `// Auto-generated fallback — ${orderedProducts.length} products from MongoDB + ainak.pk scrape
// Products ordered to match ainak.pk category order
export const FALLBACK_PRODUCTS = [\n${lines.join(',\n')},\n];\n`;

fs.writeFileSync(fallbackPath, output);
console.log(`\nWrote ${orderedProducts.length} products to ${fallbackPath}`);
console.log('\nFirst 5 sunglasses (should match ainak.pk):');
orderedProducts.filter(p => p.tags.includes('sunglasses')).slice(0, 5).forEach((p, i) => {
  console.log(`  ${i+1}. ${p.name} (${p.slug})`);
});
console.log('\nFirst 5 eyeglasses (should match ainak.pk):');
orderedProducts.filter(p => p.tags.includes('eyeglasses')).slice(0, 5).forEach((p, i) => {
  console.log(`  ${i+1}. ${p.name} (${p.slug})`);
});
