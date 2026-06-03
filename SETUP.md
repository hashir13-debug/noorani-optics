# Ainak.pk Clone — Setup Guide

## Requirements
- Node.js 18+
- MongoDB (local or MongoDB Atlas)

## Quick Start

### 1. Install MongoDB (local)
Download from https://www.mongodb.com/try/download/community

### 2. Set environment variables
Edit `.env.local`:
```
MONGODB_URI=mongodb://localhost:27017/ainak-clone
JWT_SECRET=your-very-secret-key-here
NEXTAUTH_SECRET=your-nextauth-secret
NEXTAUTH_URL=http://localhost:3000
```

### 3. Create admin user
```bash
node scripts/seed-admin.js
```
Admin credentials:
- Email: admin@ainak.pk
- Password: admin123

### 4. Run the site
```bash
npm run dev
```
Open: http://localhost:3000

### 5. Admin panel
Open: http://localhost:3000/admin
Login with admin credentials above.

## What's included

### Customer Side
- Homepage with hero banner, categories, featured products, brands, virtual try-on promo
- Shop page with filters (gender, shape, brand)
- Product detail page with image gallery, add to cart, try-on button
- Cart with quantity management
- Checkout with COD / Bank Transfer
- Login & Register

### Virtual Try-On
- Real-time MediaPipe face mesh tracking
- Glasses lock onto face landmarks — zero drift
- 8 glasses styles included
- Works with webcam

### Admin Panel (/admin)
- Dashboard with stats
- Products: add/edit/delete with image upload
- Categories: manage categories
- Orders: view and update order status
- Users: view registered users
- Settings: site name, banners, logo, WhatsApp number, social links

## Adding Products
1. Go to /admin/products/new
2. Fill product name, price, upload images
3. Select category, gender, shape
4. Save — it appears on the site immediately

## Changing Colors/Fonts
Edit `src/app/globals.css` — change the CSS variables:
```css
--primary: #1a1a1a;    /* header, buttons */
--accent: #c8a96e;     /* gold accents */
```
