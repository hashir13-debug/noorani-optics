import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Product from '@/models/Product';
import { FALLBACK_PRODUCTS } from '@/lib/fallback-products';
import { readFileSync } from 'fs';
import { join } from 'path';

function getScrapedProduct(slug: string) {
  try {
    const filePath = join(process.cwd(), 'scraped', 'products-enriched.json');
    const raw = readFileSync(filePath, 'utf-8');
    const scraped: any[] = JSON.parse(raw);
    return scraped.find(p => p.slug === slug) || null;
  } catch {
    return null;
  }
}

export async function GET(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    await connectDB();
    const product = await Product.findOne({ $or: [{ _id: id }, { slug: id }] })
      .populate('category', 'name slug');
    if (product) return NextResponse.json(product);
    // Not in DB — try scraped JSON fallback
    const fb = FALLBACK_PRODUCTS.find(p => p.slug === id || p._id === id);
    if (!fb) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    const full = getScrapedProduct(id);
    if (full) return NextResponse.json({ ...fb, images: full.localImages || fb.images });
    return NextResponse.json(fb);
  } catch {
    // MongoDB not running — search scraped JSON
    const fb = FALLBACK_PRODUCTS.find(p => p.slug === id || p._id === id);
    if (!fb) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    const full = getScrapedProduct(id);
    if (full) return NextResponse.json({ ...fb, images: full.localImages || fb.images });
    return NextResponse.json(fb);
  }
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectDB();
    const { id } = await params;
    const body = await req.json();
    const product = await Product.findByIdAndUpdate(id, body, { new: true });
    if (!product) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json(product);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}

export async function DELETE(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectDB();
    const { id } = await params;
    await Product.findByIdAndDelete(id);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
