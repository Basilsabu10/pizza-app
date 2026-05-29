# Cloudinary Setup Guide for Pizza Shop

This guide walks you through setting up Cloudinary for image storage and optimization in the pizza shop application.

## Why Cloudinary?

- **Free Tier:** 25 GB/month storage + 25 GB/month bandwidth
- **Image Optimization:** Automatic compression and format conversion
- **CDN Delivery:** Fast global content delivery
- **Easy Integration:** Simple API for uploads and retrieval
- **Cost-Effective:** Significantly cheaper than Firebase Storage after free tier

## Step 1: Create Cloudinary Account

### 1.1 Sign Up

1. Go to [Cloudinary.com](https://cloudinary.com/users/register/free)
2. Click **Sign Up for Free**
3. Choose **Developers** as your role
4. Complete the registration with email and password

### 1.2 Verify Email

1. Check your email inbox
2. Click the verification link from Cloudinary
3. Your account will be activated

### 1.3 Get Your Credentials

1. Log in to [Cloudinary Dashboard](https://cloudinary.com/console)
2. You'll see your **Cloud Name** at the top (looks like: `dp1a2b3c4d`)
3. Copy and save this value

## Step 2: Create Upload Preset

### 2.1 Go to Upload Settings

1. In Cloudinary Dashboard, click **Settings** (gear icon)
2. Go to **Upload** tab

### 2.2 Create Unsigned Upload Preset

1. Scroll down to **Upload presets**
2. Click **Add upload preset**
3. Fill in the form:
   - **Preset name:** `pizza_uploads`
   - **Signing mode:** `Unsigned` (allows uploads from browser without server key)
   - **Folder:** `pizzas` (organizes images)
   - **Resource type:** `Image`

4. Click **Save**

### 2.3 Note Your Preset Name

You'll use this preset name in the next steps.

## Step 3: Update Environment Variables

Create `.env.local` in the pizza-app folder with:

```env
# Cloudinary Configuration
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=YOUR_CLOUD_NAME
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=pizza_uploads
```

Replace `YOUR_CLOUD_NAME` with your actual Cloud Name from Step 1.3

## Step 4: Update Pizza Service

Update [lib/pizzaService.ts](lib/pizzaService.ts) to use Cloudinary:

```typescript
import { db } from './firebase';
import { collection, addDoc, updateDoc, deleteDoc, doc, getDocs } from 'firebase/firestore';

const CLOUDINARY_CLOUD_NAME = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
const CLOUDINARY_UPLOAD_PRESET = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

export interface Pizza {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  createdAt: Date;
}

// Upload image to Cloudinary
export const uploadImage = async (file: File): Promise<string> => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET || '');
  formData.append('cloud_name', CLOUDINARY_CLOUD_NAME || '');

  try {
    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
      {
        method: 'POST',
        body: formData,
      }
    );

    if (!response.ok) {
      throw new Error('Failed to upload image');
    }

    const data = await response.json();
    return data.secure_url; // Returns HTTPS URL
  } catch (error) {
    console.error('Image upload error:', error);
    throw error;
  }
};

// Add pizza to Firestore (with Cloudinary image URL)
export const addPizza = async (
  name: string,
  description: string,
  price: number,
  imageFile: File
): Promise<void> => {
  try {
    const imageUrl = await uploadImage(imageFile);

    await addDoc(collection(db, 'pizzas'), {
      name,
      description,
      price: parseFloat(price.toString()),
      imageUrl,
      createdAt: new Date(),
    });
  } catch (error) {
    console.error('Error adding pizza:', error);
    throw error;
  }
};

// Get all pizzas
export const getPizzas = async (): Promise<Pizza[]> => {
  try {
    const querySnapshot = await getDocs(collection(db, 'pizzas'));
    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate?.() || new Date(),
    })) as Pizza[];
  } catch (error) {
    console.error('Error getting pizzas:', error);
    throw error;
  }
};

// Update pizza
export const updatePizza = async (
  id: string,
  name: string,
  description: string,
  price: number,
  imageFile?: File
): Promise<void> => {
  try {
    let imageUrl = undefined;

    if (imageFile) {
      imageUrl = await uploadImage(imageFile);
    }

    const updateData: any = {
      name,
      description,
      price: parseFloat(price.toString()),
    };

    if (imageUrl) {
      updateData.imageUrl = imageUrl;
    }

    await updateDoc(doc(db, 'pizzas', id), updateData);
  } catch (error) {
    console.error('Error updating pizza:', error);
    throw error;
  }
};

// Delete pizza
export const deletePizza = async (id: string): Promise<void> => {
  try {
    await deleteDoc(doc(db, 'pizzas', id));
  } catch (error) {
    console.error('Error deleting pizza:', error);
    throw error;
  }
};
```

## Step 5: Update AddPizzaForm Component

Update [components/AddPizzaForm.tsx](components/AddPizzaForm.tsx) to handle the new upload:

```typescript
import { useState } from 'react';
import { addPizza } from '@/lib/pizzaService';

export default function AddPizzaForm({ onPizzaAdded }: { onPizzaAdded: () => void }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!image) {
      setError('Please select an image');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await addPizza(name, description, parseFloat(price), image);
      setName('');
      setDescription('');
      setPrice('');
      setImage(null);
      setPreview('');
      onPizzaAdded();
    } catch (err) {
      setError('Failed to add pizza. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 p-6 bg-white rounded-lg shadow">
      <h2 className="text-2xl font-bold">Add New Pizza</h2>

      {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded">{error}</div>}

      <div>
        <label className="block text-sm font-medium mb-2">Pizza Name</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className="w-full px-4 py-2 border rounded-lg"
          placeholder="e.g., Margherita"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Description</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
          className="w-full px-4 py-2 border rounded-lg"
          placeholder="e.g., Fresh mozzarella and basil on tomato sauce"
          rows={3}
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Price ($)</label>
        <input
          type="number"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          required
          step="0.01"
          min="0"
          className="w-full px-4 py-2 border rounded-lg"
          placeholder="e.g., 12.99"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Image</label>
        <input
          type="file"
          accept="image/*"
          onChange={handleImageChange}
          required
          className="w-full"
        />
        {preview && <img src={preview} alt="Preview" className="mt-4 w-32 h-32 object-cover rounded" />}
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
      >
        {loading ? 'Uploading...' : 'Add Pizza'}
      </button>
    </form>
  );
}
```

## Step 6: Update EditPizzaForm Component

Update [components/EditPizzaForm.tsx](components/EditPizzaForm.tsx):

```typescript
import { useState } from 'react';
import { updatePizza } from '@/lib/pizzaService';

interface EditPizzaFormProps {
  pizza: {
    id: string;
    name: string;
    description: string;
    price: number;
    imageUrl: string;
  };
  onPizzaUpdated: () => void;
  onCancel: () => void;
}

export default function EditPizzaForm({ pizza, onPizzaUpdated, onCancel }: EditPizzaFormProps) {
  const [name, setName] = useState(pizza.name);
  const [description, setDescription] = useState(pizza.description);
  const [price, setPrice] = useState(pizza.price.toString());
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState(pizza.imageUrl);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await updatePizza(pizza.id, name, description, parseFloat(price), image || undefined);
      onPizzaUpdated();
    } catch (err) {
      setError('Failed to update pizza. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 p-6 bg-white rounded-lg shadow">
      <h2 className="text-2xl font-bold">Edit Pizza</h2>

      {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded">{error}</div>}

      <div>
        <label className="block text-sm font-medium mb-2">Pizza Name</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className="w-full px-4 py-2 border rounded-lg"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Description</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
          className="w-full px-4 py-2 border rounded-lg"
          rows={3}
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Price ($)</label>
        <input
          type="number"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          required
          step="0.01"
          min="0"
          className="w-full px-4 py-2 border rounded-lg"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Image (optional - leave empty to keep current)</label>
        <input
          type="file"
          accept="image/*"
          onChange={handleImageChange}
          className="w-full"
        />
        {preview && <img src={preview} alt="Preview" className="mt-4 w-32 h-32 object-cover rounded" />}
      </div>

      <div className="flex gap-4">
        <button
          type="submit"
          disabled={loading}
          className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
        >
          {loading ? 'Updating...' : 'Update Pizza'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 bg-gray-400 text-white py-2 rounded-lg hover:bg-gray-500"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
```

## Step 7: Environment Variables for Vercel Deployment

When deploying to Vercel, add these environment variables:

1. Go to Vercel Dashboard → Your Project → Settings → Environment Variables
2. Add:
   - **Key:** `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`
   - **Value:** Your Cloudinary Cloud Name
   - **Environments:** Check Production and Preview

3. Add:
   - **Key:** `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET`
   - **Value:** `pizza_uploads`
   - **Environments:** Check Production and Preview

4. Click Save and redeploy

## Step 8: Test Cloudinary Integration

1. Run locally:
   ```bash
   npm run dev
   ```

2. Test image upload:
   - Go to Menu → Add New Pizza
   - Upload an image
   - Fill in details and submit
   - Verify image appears in the menu

3. Test in Cloudinary Dashboard:
   - Go to [Cloudinary Dashboard](https://cloudinary.com/console)
   - Go to **Media Library**
   - Verify your uploaded images appear in the `pizzas` folder

## Cloudinary Features to Use

### Image Optimization

Cloudinary automatically optimizes images. You can add transformations to the URL:

```typescript
// Example: Get a 300x300 thumbnail
const thumbnailUrl = imageUrl.replace('/upload/', '/upload/w_300,h_300,c_fill/');

// Example: Convert to WebP format
const webpUrl = imageUrl.replace('/upload/', '/upload/f_webp/');

// Example: Add quality optimization
const optimizedUrl = imageUrl.replace('/upload/', '/upload/q_auto,f_auto/');
```

### Image Responsive

For better performance, use Cloudinary's responsive image URLs:

```typescript
// In PizzaCard component
<img
  src={pizza.imageUrl.replace('/upload/', '/upload/w_500,h_500,c_fill/')}
  alt={pizza.name}
  className="w-full h-64 object-cover rounded"
/>
```

## Pricing After Free Tier

| Plan | Storage | Bandwidth | Price/month |
|------|---------|-----------|------------|
| Free | 25 GB | 25 GB | $0 |
| Pro | 500 GB | 500 GB | $99 |
| Business | 2 TB | 2 TB | $399 |

For the pizza shop, the **free tier** should be sufficient for development and small production deployments.

## Troubleshooting

### Images not uploading
- Verify `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` is correct
- Check that upload preset is set to `Unsigned`
- Verify preset folder is set to `pizzas`

### "Failed to upload image" error
- Check browser console for detailed error
- Verify environment variables are loaded
- Ensure file size is under Cloudinary limits (5MB recommended)

### Images loading slowly
- Cloudinary CDN should be fast globally
- Use transformations to reduce file size
- Check your internet connection

### Free tier exceeded
- Check usage in Cloudinary Dashboard → Usage
- Compress existing images or delete unused ones
- Consider upgrading to paid plan

## Next Steps

1. ✅ Set up Cloudinary account
2. ✅ Create unsigned upload preset
3. ✅ Update `.env.local` with credentials
4. ✅ Update pizzaService.ts
5. ✅ Update AddPizzaForm component
6. ✅ Update EditPizzaForm component
7. ✅ Test locally
8. ✅ Deploy to Vercel with environment variables
9. Monitor usage in Cloudinary Dashboard

## Support

- [Cloudinary Docs](https://cloudinary.com/documentation)
- [Cloudinary Upload API](https://cloudinary.com/documentation/image_upload_api_reference)
- [Cloudinary React SDK](https://cloudinary.com/documentation/react_integration)
