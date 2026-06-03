import mongoose, { Schema, Document } from 'mongoose';

export interface ISettings extends Document {
  siteName: string;
  siteTagline: string;
  logo: string;
  favicon: string;
  heroBanners: { image: string; title: string; subtitle: string; link: string; }[];
  promoBanners: { image: string; title: string; link: string; }[];
  whatsappNumber: string;
  contactEmail: string;
  contactPhone: string;
  address: string;
  socialLinks: { facebook?: string; instagram?: string; tiktok?: string; youtube?: string; };
  freeDeliveryThreshold: number;
  shippingFee: number;
  metaTitle: string;
  metaDescription: string;
}

const SettingsSchema = new Schema<ISettings>({
  siteName: { type: String, default: 'Ainak.pk' },
  siteTagline: { type: String, default: 'Buy Online Eye Glasses in Pakistan' },
  logo: { type: String, default: '' },
  favicon: { type: String, default: '' },
  heroBanners: [{ image: String, title: String, subtitle: String, link: String }],
  promoBanners: [{ image: String, title: String, link: String }],
  whatsappNumber: { type: String, default: '+923001234567' },
  contactEmail: { type: String, default: 'info@ainak.pk' },
  contactPhone: { type: String, default: '+92 300 1234567' },
  address: { type: String, default: 'Lahore, Pakistan' },
  socialLinks: {
    facebook: String,
    instagram: String,
    tiktok: String,
    youtube: String,
  },
  freeDeliveryThreshold: { type: Number, default: 0 },
  shippingFee: { type: Number, default: 0 },
  metaTitle: { type: String, default: 'Buy Online Eye Glasses in Pakistan | Ainak.pk' },
  metaDescription: { type: String, default: 'Best online eyewear store in Pakistan.' },
}, { timestamps: true });

export default mongoose.models.Settings || mongoose.model<ISettings>('Settings', SettingsSchema);
