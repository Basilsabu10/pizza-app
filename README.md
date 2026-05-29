# 🍕 Slice of Heaven Pizza Shop

A modern, fully editable pizza shop web application built with Next.js, React, Tailwind CSS, and Firebase. Anyone can add, edit, and delete pizzas without authentication!

## Features

✨ **No Authentication Required** - Visitors can freely add, edit, and delete pizzas  
📸 **Image Uploads** - Upload pizza images directly to Firebase Storage  
🔄 **Real-Time Updates** - See menu changes instantly across all browsers  
🛒 **Shopping Cart** - Add pizzas to cart and checkout  
📱 **Responsive Design** - Works on desktop, tablet, and mobile  
☁️ **Serverless** - Built entirely on Firebase - no backend server needed  
⚡ **Fast Deployment** - Deploy instantly to Vercel  

## Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript, Tailwind CSS
- **Database**: Firebase Firestore
- **Storage**: Firebase Cloud Storage
- **Hosting**: Vercel
- **Image Upload**: react-dropzone

## Quick Start

### Local Development

1. **Setup environment:**
```bash
cd pizza-app
npm install
```

2. **Copy `.env.example` to `.env.local` and fill in your credentials:**
```bash
cp .env.example .env.local
```

3. **Update `.env.local` with Firebase and Cloudinary values** (see DEPLOYMENT.md and CLOUDINARY_SETUP.md)

4. **Run dev server:**
```bash
npm run dev
```

4. Open http://localhost:3000

### Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for complete Firebase and Vercel setup.

## Project Structure

```
├── app/                    # Next.js app directory
│   ├── layout.tsx         # Main layout
│   ├── page.tsx           # Home page
│   └── menu/page.tsx      # Menu with CRUD
├── components/            # React components
│   ├── PizzaCard.tsx      # Pizza card
│   ├── AddPizzaForm.tsx   # Add form
│   ├── EditPizzaForm.tsx  # Edit form
│   └── Cart.tsx           # Shopping cart
├── lib/                   # Core logic
│   ├── firebase.ts        # Firebase config
│   └── pizzaService.ts    # Firestore operations
└── public/                # Pizza images
```

## How It Works

- **View**: Fetch pizzas from Firestore (real-time)
- **Add**: Upload image to Storage, save to Firestore
- **Edit**: Update pizza details and/or image
- **Delete**: Remove pizza from Firestore
- **Cart**: Manage items in localStorage, checkout

## Environment Variables

```
NEXT_PUBLIC_FIREBASE_API_KEY
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN
NEXT_PUBLIC_FIREBASE_PROJECT_ID
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID
NEXT_PUBLIC_FIREBASE_APP_ID
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET
```

## Key Features

- ✅ No backend server needed
- ✅ Real-time database updates
- ✅ Image upload to cloud storage
- ✅ Fully responsive design
- ✅ One-click Vercel deployment

## Next Steps

1. Create Firebase project
2. Add environment variables
3. Deploy to Vercel

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed instructions.

---

Made with ❤️ - Slice of Heaven Pizza Shop
