import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  getDocs,
  query,
  orderBy,
  Timestamp,
} from 'firebase/firestore';
import { db } from './firebase';
import { v4 as uuidv4 } from 'uuid';

export interface Pizza {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  createdBy: string;
}

export interface PizzaInput {
  name: string;
  description: string;
  price: number;
  image: File;
}

export interface PizzaUpdate {
  name?: string;
  description?: string;
  price?: number;
  image?: File;
}

const generateSessionId = () => {
  if (typeof window !== 'undefined') {
    let sessionId = sessionStorage.getItem('pizza_session_id');
    if (!sessionId) {
      sessionId = uuidv4();
      sessionStorage.setItem('pizza_session_id', sessionId);
    }
    return sessionId;
  }
  return 'server';
};

const CLOUDINARY_CLOUD_NAME = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
const CLOUDINARY_UPLOAD_PRESET = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

// Validate Cloudinary configuration
if (typeof window !== 'undefined') {
  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_UPLOAD_PRESET) {
    console.error(
      'Cloudinary environment variables are not configured. Please set NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME and NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET in your .env.local or Vercel environment variables.'
    );
  }
}

export const validateCloudinaryConfig = (): { valid: boolean; message?: string } => {
  if (!CLOUDINARY_CLOUD_NAME) {
    return {
      valid: false,
      message: 'Cloudinary Cloud Name is not configured. Check your environment variables.',
    };
  }
  if (!CLOUDINARY_UPLOAD_PRESET) {
    return {
      valid: false,
      message: 'Cloudinary Upload Preset is not configured. Check your environment variables.',
    };
  }
  return { valid: true };
};

export const uploadImage = async (file: File): Promise<string> => {
  const config = validateCloudinaryConfig();
  if (!config.valid) {
    throw new Error(config.message || 'Cloudinary is not configured');
  }

  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET!);
  formData.append('folder', 'pizzas');

  try {
    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
      {
        method: 'POST',
        body: formData,
      }
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        errorData.error?.message || `Cloudinary upload failed with status ${response.status}`
      );
    }

    const data = await response.json();
    return data.secure_url as string;
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Image upload failed: ${error.message}`);
    }
    throw error;
  }
};

export const getPizzas = async (): Promise<Pizza[]> => {
  const q = query(
    collection(db, 'pizzas'),
    orderBy('createdAt', 'desc')
  );
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  } as Pizza));
};

export const addPizza = async (data: PizzaInput): Promise<string> => {
  const imageUrl = await uploadImage(data.image);
  const docRef = await addDoc(collection(db, 'pizzas'), {
    name: data.name,
    description: data.description,
    price: data.price,
    imageUrl,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
    createdBy: generateSessionId(),
  });
  return docRef.id;
};

export const updatePizza = async (
  id: string,
  data: PizzaUpdate
): Promise<void> => {
  const updateData: any = {
    updatedAt: Timestamp.now(),
  };

  if (data.name) updateData.name = data.name;
  if (data.description) updateData.description = data.description;
  if (data.price !== undefined) updateData.price = data.price;

  if (data.image) {
    const imageUrl = await uploadImage(data.image);
    updateData.imageUrl = imageUrl;
  }

  const docRef = doc(db, 'pizzas', id);
  await updateDoc(docRef, updateData);
};

export const deletePizza = async (id: string): Promise<void> => {
  const docRef = doc(db, 'pizzas', id);
  await deleteDoc(docRef);
};
