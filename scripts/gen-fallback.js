const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

mongoose.connect('mongodb://localhost:27017/ainak-clone').then(async () => {
  const c = mongoose.connection.db.collection('products');
  const products = await c.find({ isActive: true }, {
    projection: { name: 1, slug: 1, price: 1, salePrice: 1, images: 1, brand: 1, tags: 1, isFeatured: 1 }
  }).sort({ brand: 1, name: 1 }).toArray();

  console.log('Generating fallback for', products.length, 'products...');

  const lines = [
    '// Auto-generated fallback — ' + products.length + ' products from MongoDB',
    'export const FALLBACK_PRODUCTS = ['
  ];

  for (const p of products) {
    const img = (p.images && p.images[0]) ? p.images[0] : '';
    const name = (p.name || '').replace(/\\/g, '\\\\').replace(/"/g, '\\"');
    const brand = (p.brand || '').replace(/"/g, '\\"');
    const salePrice = p.salePrice && p.salePrice !== p.price ? ', salePrice: ' + p.salePrice : '';
    const tags = (p.tags || []).map(t => '"' + t + '"').join(', ');
    const featured = p.isFeatured ? 'true' : 'false';
    lines.push(
      '  { _id: "' + p.slug + '", name: "' + name + '", slug: "' + p.slug + '", price: ' + (p.price || 5000) +
      salePrice + ', images: ["' + img + '"], brand: "' + brand + '", isFeatured: ' + featured +
      ', tags: [' + tags + '] },'
    );
  }

  lines.push('];');
  lines.push('');

  const outPath = path.join(__dirname, '..', 'src', 'lib', 'fallback-products.ts');
  fs.writeFileSync(outPath, lines.join('\n'), 'utf8');
  console.log('Written to', outPath);
  console.log('Total products in fallback:', products.length);

  await mongoose.disconnect();
}).catch(e => { console.error('Error:', e.message); process.exit(1); });
