'use client';

import Image from 'next/image';
import { Pizza } from '@/lib/pizzaService';
import { useState } from 'react';

interface PizzaCardProps {
  pizza: Pizza;
  onEdit: (pizza: Pizza) => void;
  onDelete: (id: string) => void;
  onAddToCart: (name: string, price: number) => void;
}

export default function PizzaCard({
  pizza,
  onEdit,
  onDelete,
  onAddToCart,
}: PizzaCardProps) {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this pizza?')) return;
    setIsDeleting(true);
    try {
      await onDelete(pizza.id);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="bg-white rounded-lg overflow-hidden shadow-md hover:shadow-lg transition-shadow p-5">
      <div className="relative w-full h-48 mb-4">
        <Image
          src={pizza.imageUrl}
          alt={pizza.name}
          fill
          className="object-cover rounded-lg"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />
      </div>

      <h3 className="text-lg font-bold text-red-600 mb-2">{pizza.name}</h3>
      <p className="text-gray-700 text-sm mb-3 line-clamp-2">
        {pizza.description}
      </p>

      <div className="flex justify-between items-center mb-4">
        <span className="text-xl font-bold text-gray-800">
          ${pizza.price.toFixed(2)}
        </span>
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => onAddToCart(pizza.name, pizza.price)}
          className="flex-1 bg-red-600 text-white py-2 rounded hover:bg-red-700 transition"
        >
          Add to Order
        </button>
        <button
          onClick={() => onEdit(pizza)}
          className="flex-1 bg-blue-500 text-white py-2 rounded hover:bg-blue-600 transition"
        >
          Edit
        </button>
        <button
          onClick={handleDelete}
          disabled={isDeleting}
          className="flex-1 bg-gray-500 text-white py-2 rounded hover:bg-gray-600 transition disabled:opacity-50"
        >
          {isDeleting ? 'Deleting...' : 'Delete'}
        </button>
      </div>
    </div>
  );
}
