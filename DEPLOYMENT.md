# Pizza Shop Deployment Guide

This guide walks you through setting up Firebase and deploying the pizza shop to Vercel.

## Prerequisites

- Node.js 18+ installed
- Git installed
- GitHub account
- Vercel account (free tier available)

## Step 1: Firebase Setup

### 1.1 Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Click "Add Project"
3. Enter project name: "pizza-shop" (or your preference)
4. Disable Analytics (optional), then click Create

### 1.2 Enable Firestore Database

1. In Firebase Console, go to **Build > Firestore Database**
2. Click **Create Database**
3. Start in **Test Mode** (for development)
4. Choose location (US recommended)
5. Click **Enable**

**Important:** Before deploying to production, update security rules. In the **Rules** tab, replace with:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /pizzas/{document=**} {
      allow read: if true;
      allow create, update, delete: if true;
    }
  }
}
```

### 1.3 Image Storage: Use Cloudinary (Recommended)

**⭐ We recommend Cloudinary for image storage** - it's free, fast, and requires minimal setup.

See [CLOUDINARY_SETUP.md](CLOUDINARY_SETUP.md) for complete Cloudinary integration guide including:
- Account setup
- Upload preset configuration
- Code implementation
- Environment variables
- Deployment to Vercel

**Free Tier Benefits:**
- 25 GB/month storage (vs Firebase's costs)
- 25 GB/month bandwidth
- Automatic image optimization
- Global CDN delivery
- No credit card required

### 1.4 Get Firebase Credentials

1. In Firebase Console, go to **Project Settings** (gear icon)
2. Go to **Service Accounts** tab
3. Scroll to "SDK Setup and Configuration"
4. Copy the entire JavaScript config (looks like below)

```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

5. Save each value - you'll need them locally

## Step 2: Local Development Setup

### 2.1 Setup Environment Variables with Cloudinary

See [CLOUDINARY_SETUP.md](CLOUDINARY_SETUP.md) for detailed setup. Quick summary:

1. In the pizza-app folder, create `.env.local`:

```
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloud_name
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=pizza_uploads
```

2. Get your Cloud Name from [Cloudinary Dashboard](https://cloudinary.com/console)

### 2.2 Run Locally

```bash
cd pizza-app
npm run dev
```

Open http://localhost:3000 in your browser.

**Test these actions:**
- View home page ✓
- Go to Menu page ✓
- Click "Add New Pizza" ✓
- Upload an image, fill details, submit ✓
- Verify pizza appears in menu with image ✓
- Try Edit and Delete buttons ✓
- Add pizzas to cart and checkout ✓

## Step 3: Deploy to Vercel

### 3.1 Push to GitHub

1. Initialize git repo (if not already done):
```bash
cd pizza-app
git add .
git commit -m "Initial pizza shop setup"
```

2. Create repository on GitHub

3. Push code:
```bash
git remote add origin https://github.com/YOUR_USERNAME/pizza-app.git
git branch -M main
git push -u origin main
```

### 3.2 Connect to Vercel

1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Click **Add New... > Project**
3. Select your GitHub repository (pizza-app)
4. Click **Import**

### 3.3 Configure Environment Variables

1. In Vercel project settings, go to **Settings > Environment Variables**
2. Add Cloudinary variables:
   - **Key:** `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`
   - **Value:** Your Cloudinary Cloud Name
   - **Environments:** Production and Preview

3. Add:
   - **Key:** `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET`
   - **Value:** `pizza_uploads`
   - **Environments:** Production and Preview

4. Click **Save** and redeploy

### 3.4 Deploy

1. Click **Deploy**
2. Wait for build to complete (1-2 minutes)
3. You'll get a deployment URL like: `https://pizza-app-xyz.vercel.app`

## Step 4: Test Deployed App

1. Open your Vercel deployment URL
2. Test all functionality:
   - Home page displays correctly
   - Menu page loads pizzas from Firebase
   - Can add new pizzas with images
   - Can edit/delete pizzas
   - Images upload to Cloudinary and display
   - Add to cart functionality works

## Troubleshooting

### Images not loading
- Verify `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` is set correctly in Vercel
- Check that Cloudinary upload preset exists and is set to `Unsigned`
- Verify images appear in Cloudinary Dashboard → Media Library
- See [CLOUDINARY_SETUP.md](CLOUDINARY_SETUP.md#troubleshooting) for detailed troubleshooting

### "Failed to add pizza" error
- Check all Cloudinary environment variables are correct
- Verify Firestore database is enabled (for storing pizza data)
- Check browser console for detailed error messages
- Ensure image file size is under 5MB

### Build fails on Vercel
- Check build logs in Vercel dashboard
- Ensure all environment variables are set
- Try rebuilding

### Database showing no pizzas
- Verify Firestore is enabled in Firebase
- Check database URL in Settings > Databases
- Make sure collection name is "pizzas"

## Next Steps

### Pre-Production Recommendations

1. **Security**: Switch from test mode to production rules (see Step 1.2-1.3)
2. **Rate Limiting**: Consider adding rate limiting for add/edit/delete
3. **File Size Limits**: Currently allows up to 5MB images
4. **Backup**: Enable Firebase backups
5. **Custom Domain**: Add custom domain in Vercel

### Optional Enhancements

- Add authentication for admin controls
- Add email notifications for new pizzas
- Add search/filter functionality
- Add pizza categories
- Add pagination for large menus
- Add social sharing buttons
- Add analytics tracking

## Support

For Firebase issues: https://firebase.google.com/support
For Vercel issues: https://vercel.com/docs
For Next.js issues: https://nextjs.org/docs
