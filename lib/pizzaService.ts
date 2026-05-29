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
import {
  ref,
  uploadBytes,
  getDownloadURL,
} from 'firebase/storage';
import { db, storage } from './firebase';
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

export const uploadImage = async (file: File): Promise<string> => {
  const fileName = `${Date.now()}-${uuidv4()}-${file.name}`;
  const storageRef = ref(storage, `pizzas/${fileName}`);
  await uploadBytes(storageRef, file);
  const downloadURL = await getDownloadURL(storageRef);
  return downloadURL;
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
