import mongoose, { Schema, Document } from 'mongoose';

export interface IProduct extends Document {
  name: string;
  slug: string;
  description: string;
  price: number;
  salePrice?: number;
  images: string[];
  category: mongoose.Types.ObjectId;
  brand: string;
  frameShape: string;
  frameColor: string[];
  material: string;
  gender: 'men' | 'women' | 'unisex';
  stock: number;
  sku: string;
  tags: string[];
  isFeatured: boolean;
  isActive: boolean;
  tryOnModel?: string;
  createdAt: Date;
}

const ProductSchema = new Schema<IProduct>({
  name: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  description: { type: String, default: '' },
  price: { type: Number, required: true },
  salePrice: { type: Number },
  images: [{ type: String }],
  category: { type: Schema.Types.ObjectId, ref: 'Category' },
  brand: { type: String, default: '' },
  frameShape: { type: String, default: '' },
  frameColor: [{ type: String }],
  material: { type: String, default: '' },
  gender: { type: String, enum: ['men', 'women', 'unisex'], default: 'unisex' },
  stock: { type: Number, default: 0 },
  sku: { type: String, default: '' },
  tags: [{ type: String }],
  isFeatured: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  tryOnModel: { type: String },
}, { timestamps: true });

export default mongoose.models.Product || mongoose.model<IProduct>('Product', ProductSchema);
