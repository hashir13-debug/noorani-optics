import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Product from '@/models/Product';
import { FALLBACK_PRODUCTS } from '@/lib/fallback-products';

type FallbackProduct = typeof FALLBACK_PRODUCTS[number];

function applyFallbackFilters(products: FallbackProduct[], params: URLSearchParams) {
  let result = [...products];
  const search = params.get('search');
  const brand = params.get('brand');
  const featured = params.get('featured');
  const type = params.get('type');      // 'sunglasses' | 'eyeglasses' | 'photochromic' | 'contact-lenses'
  const gender = params.get('gender');  // 'men' | 'women'

  if (search) {
    const q = search.toLowerCase();
    result = result.filter(p => p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q));
  }
  if (brand) result = result.filter(p => p.brand.toLowerCase().includes(brand.toLowerCase()));
  if (featured === 'true') result = result.filter(p => p.isFeatured);

  // Category type filtering
  if (type === 'eyeglasses') {
    result = result.filter(p => (p.tags || []).some(t => t === 'eyeglasses'));
  } else if (type === 'sunglasses') {
    // Sunglasses = everything that is NOT eyeglasses/contact-lenses/photochromic
    result = result.filter(p => {
      const tags = (p.tags || []).map(t => t.toLowerCase());
      return !tags.includes('eyeglasses') && !tags.includes('contact-lenses') && !tags.includes('photochromic');
    });
  } else if (type === 'photochromic') {
    result = result.filter(p => (p.tags || []).some(t => t === 'photochromic'));
  } else if (type === 'contact-lenses') {
    result = result.filter(p => (p.tags || []).some(t => t === 'contact-lenses'));
  }

  // Gender filtering (tags-based)
  if (gender === 'men') {
    result = result.filter(p => {
      const tags = (p.tags || []).map(t => t.toLowerCase());
      return tags.includes('men') || tags.includes('men,women') || !tags.includes('women');
    });
  } else if (gender === 'women') {
    result = result.filter(p => {
      const tags = (p.tags || []).map(t => t.toLowerCase());
      return tags.includes('women') || tags.includes('men,women') || !tags.includes('men');
    });
  }

  const sort = params.get('sort') || '-createdAt';
  if (sort === 'price') result.sort((a, b) => ((a as any).salePrice ?? a.price) - ((b as any).salePrice ?? b.price));
  if (sort === '-price') result.sort((a, b) => ((b as any).salePrice ?? b.price) - ((a as any).salePrice ?? a.price));

  return result;
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const page = parseInt(searchParams.get('page') || '1');
  const limit = parseInt(searchParams.get('limit') || '12');

  try {
    await connectDB();
    const category = searchParams.get('category');
    const gender = searchParams.get('gender');
    const brand = searchParams.get('brand');
    const shape = searchParams.get('shape');
    const featured = searchParams.get('featured');
    const search = searchParams.get('search');
    const sort = searchParams.get('sort') || '-createdAt';

    const type = searchParams.get('type');
    const query: Record<string, unknown> = { isActive: true };
    if (category) query.category = category;
    if (gender) query.gender = gender;
    if (brand) query.brand = new RegExp(brand, 'i');
    if (shape) query.frameShape = new RegExp(shape, 'i');
    if (featured === 'true') query.isFeatured = true;
    if (type === 'eyeglasses') query.tags = 'eyeglasses';
    if (type === 'sunglasses') query.tags = { $nin: ['eyeglasses', 'contact-lenses', 'photochromic'] };
    if (type === 'photochromic') query.tags = 'photochromic';
    if (type === 'contact-lenses') query.tags = 'contact-lenses';
    if (search) query.$or = [
      { name: new RegExp(search, 'i') },
      { brand: new RegExp(search, 'i') },
      { tags: new RegExp(search, 'i') },
    ];

    const total = await Product.countDocuments(query);

    if (total === 0) {
      const filtered = applyFallbackFilters(FALLBACK_PRODUCTS, searchParams);
      const total2 = filtered.length;
      const slice = filtered.slice((page - 1) * limit, page * limit);
      return NextResponse.json({ products: slice, total: total2, page, pages: Math.ceil(total2 / limit) });
    }

    const products = await Product.find(query)
      .populate('category', 'name slug')
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    return NextResponse.json({ products, total, page, pages: Math.ceil(total / limit) });
  } catch {
    // MongoDB not running — serve all from scraped fallback
    const filtered = applyFallbackFilters(FALLBACK_PRODUCTS, searchParams);
    const total = filtered.length;
    const slice = filtered.slice((page - 1) * limit, page * limit);
    return NextResponse.json({ products: slice, total, page, pages: Math.ceil(total / limit) });
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();
    const product = await Product.create(body);
    return NextResponse.json(product, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
