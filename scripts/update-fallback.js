// Processes scraped ainak.pk data and updates fallback-products.ts with correct category tags
// Run AFTER scrape-ainak.js has completed
const fs = require('fs');
const path = require('path');

const scrapedPath = path.join(__dirname, '..', 'scraped', 'ainak-categories.json');
const fallbackPath = path.join(__dirname, '..', 'src', 'lib', 'fallback-products.ts');

if (!fs.existsSync(scrapedPath)) {
  console.error('Run scripts/scrape-ainak.js first!');
  process.exit(1);
}

const scraped = JSON.parse(fs.readFileSync(scrapedPath, 'utf8'));

// Build slug sets per category
const sunglassesSlugs = new Set((scraped.sunglasses || []).map(p => p.slug));
const eyeglassesSlugs = new Set((scraped.eyeglasses || []).map(p => p.slug));
const photochromicSlugs = new Set((scraped.photochromic || []).map(p => p.slug));
const contactLensesSlugs = new Set((scraped['contact-lenses'] || []).map(p => p.slug));

console.log(`Sunglasses slugs: ${sunglassesSlugs.size}`);
console.log(`Eyeglasses slugs: ${eyeglassesSlugs.size}`);
console.log(`Photochromic slugs: ${photochromicSlugs.size}`);
console.log(`Contact lenses slugs: ${contactLensesSlugs.size}`);

// Also build price/badge maps from scraped data
const scrapedPrices = {};
const scrapedBadges = {};
const scrapedNames = {};
for (const [cat, products] of Object.entries(scraped)) {
  for (const p of products) {
    if (!scrapedPrices[p.slug]) {
      // Parse price from "Rs 4,000" format
      const m = p.priceText.match(/[\d,]+/);
      scrapedPrices[p.slug] = m ? parseInt(m[0].replace(/,/g, '')) : null;
      scrapedBadges[p.slug] = p.badges || [];
      scrapedNames[p.slug] = p.name;
    }
  }
}

// Read current fallback
const fallbackContent = fs.readFileSync(fallbackPath, 'utf8');

// Parse the fallback products array
// We need to update each product's tags based on scraped category data
const lines = fallbackContent.split('\n');
const updatedLines = [];
let changeCount = 0;
let sunglassesCount = 0;
let eyeglassesCount = 0;
let untaggedCount = 0;

// We'll process the entire file and update tags
// Strategy: regex replace tags arrays for known slugs
let content = fallbackContent;

// For each product in the fallback, determine correct category
// Extract all slugs from fallback using regex
const slugMatches = [...content.matchAll(/slug:\s*"([^"]+)"/g)];
const fallbackSlugs = slugMatches.map(m => m[1]);

console.log(`\nFallback products: ${fallbackSlugs.length}`);

// Check overlap
const inBoth = fallbackSlugs.filter(s => sunglassesSlugs.has(s) || eyeglassesSlugs.has(s) || photochromicSlugs.has(s));
const sunglassesInFallback = fallbackSlugs.filter(s => sunglassesSlugs.has(s));
const eyeglassesInFallback = fallbackSlugs.filter(s => eyeglassesSlugs.has(s));

console.log(`Products in fallback that are in scraped categories: ${inBoth.length}`);
console.log(`  Sunglasses: ${sunglassesInFallback.length}`);
console.log(`  Eyeglasses: ${eyeglassesInFallback.length}`);

// Now reorder the fallback to match ainak.pk order
// Put sunglasses first (in ainak.pk order), then eyeglasses (in ainak.pk order), then rest

// Extract all product objects from fallback
const productRegex = /\{[^}]+\}/gs;
const productMatches = [...content.matchAll(
  /\{ _id: "[^"]+", name: "[^"]+", slug: "[^"]+"(?:, [^}]+)?\}/g
)];

console.log(`\nProduct objects found in fallback: ${productMatches.length}`);

// Build a mapping of slug → full product object string
const slugToProductStr = {};
for (const match of productMatches) {
  const slugM = match[0].match(/slug:\s*"([^"]+)"/);
  if (slugM) slugToProductStr[slugM[1]] = match[0];
}

// Process content: update tags for known category products
let updatedContent = content;

function updateProductTags(slug, newTags) {
  // Find the product line with this slug and update its tags
  const regex = new RegExp(
    `(\\{ _id: "${slug.replace(/[.*+?^${}()|[\\]\\\\]/g, '\\\\$&')}"[^}]+tags: \\[)[^\\]]*\\]`,
    'g'
  );
  const tagsStr = newTags.map(t => `"${t}"`).join(', ');
  const newContent = updatedContent.replace(regex, `$1${tagsStr}]`);
  if (newContent !== updatedContent) {
    updatedContent = newContent;
    return true;
  }
  return false;
}

// Update sunglasses products: add "sunglasses" tag, remove "eyeglasses" tag
for (const slug of sunglassesInFallback) {
  // Get current tags for this slug
  const productMatch = updatedContent.match(
    new RegExp(`\\{ _id: "${slug.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"[^}]+\\}`)
  );
  if (!productMatch) continue;

  const tagsMatch = productMatch[0].match(/tags: \[([^\]]*)\]/);
  const currentTags = tagsMatch
    ? tagsMatch[1].split(',').map(t => t.trim().replace(/"/g, '')).filter(Boolean)
    : [];

  // Build new tags: add 'sunglasses', keep brand/other tags, remove 'eyeglasses'
  const newTags = ['sunglasses'];
  for (const t of currentTags) {
    if (t !== 'eyeglasses' && t !== 'sunglasses') newTags.push(t);
  }
  // Add scraped badges as tags
  if (scrapedBadges[slug]) {
    for (const b of scrapedBadges[slug]) {
      const bl = b.toLowerCase();
      if (!newTags.includes(bl)) newTags.push(bl);
    }
  }

  if (updateProductTags(slug, newTags)) {
    sunglassesCount++;
  }
}

// Update eyeglasses products: ensure "eyeglasses" tag present
for (const slug of eyeglassesInFallback) {
  const productMatch = updatedContent.match(
    new RegExp(`\\{ _id: "${slug.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"[^}]+\\}`)
  );
  if (!productMatch) continue;

  const tagsMatch = productMatch[0].match(/tags: \[([^\]]*)\]/);
  const currentTags = tagsMatch
    ? tagsMatch[1].split(',').map(t => t.trim().replace(/"/g, '')).filter(Boolean)
    : [];

  // Ensure eyeglasses tag is present, remove sunglasses tag
  const newTags = ['eyeglasses'];
  for (const t of currentTags) {
    if (t !== 'sunglasses' && t !== 'eyeglasses') newTags.push(t);
  }

  if (updateProductTags(slug, newTags)) {
    eyeglassesCount++;
  }
}

// Products in fallback not in any scraped category — tag as sunglasses if no eyeglasses tag
let untagged = 0;
for (const slug of fallbackSlugs) {
  if (!sunglassesSlugs.has(slug) && !eyeglassesSlugs.has(slug) &&
      !photochromicSlugs.has(slug) && !contactLensesSlugs.has(slug)) {
    untagged++;
  }
}
console.log(`\nProducts NOT in any scraped category: ${untagged}`);
console.log('(These will keep their existing tags)');

console.log(`\nUpdated tags:`);
console.log(`  Tagged as sunglasses: ${sunglassesCount}`);
console.log(`  Tagged as eyeglasses: ${eyeglassesCount}`);

// Write updated fallback
fs.writeFileSync(fallbackPath, updatedContent);
console.log(`\nUpdated ${fallbackPath}`);
console.log('\nDone! Run npm run dev to see changes.');
