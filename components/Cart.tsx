'use client';

import { useEffect, useState } from 'react';

interface CartItem {
  name: string;
  price: number;
}

interface CartProps {
  onCheckout: () => void;
}

export default function Cart({ onCheckout }: CartProps) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [total, setTotal] = useState(0);
  const [showConfirmation, setShowConfirmation] = useState(false);

  useEffect(() => {
    const storedCart = localStorage.getItem('pizza_cart');
    if (storedCart) {
      setCart(JSON.parse(storedCart));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('pizza_cart', JSON.stringify(cart));
    const newTotal = cart.reduce((sum, item) => sum + item.price, 0);
    setTotal(newTotal);
  }, [cart]);

  const addToCart = (name: string, price: number) => {
    setCart([...cart, { name, price }]);
    alert(`${name} added to cart!`);
  };

  const removeFromCart = (index: number) => {
    setCart(cart.filter((_, i) => i !== index));
  };

  const handleCheckout = () => {
    if (cart.length === 0) {
      alert('Your cart is empty!');
      return;
    }
    setShowConfirmation(true);
    setCart([]);
    setTimeout(() => setShowConfirmation(false), 3000);
  };

  return (
    <div className="mb-6">
      <div className="flex flex-wrap items-center gap-4 p-4 bg-white rounded-lg shadow">
        <button
          onClick={handleCheckout}
          className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded transition"
        >
          Checkout
        </button>
        <span className="font-semibold">Total: ${total.toFixed(2)}</span>
        {showConfirmation && (
          <span className="text-green-600 font-semibold">
            Order placed! Total: ${total.toFixed(2)}
          </span>
        )}
      </div>

      {cart.length > 0 && (
        <div className="mt-4 bg-white rounded-lg shadow p-4">
          <h3 className="font-bold mb-3">Cart Items ({cart.length})</h3>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {cart.map((item, index) => (
              <div
                key={index}
                className="flex justify-between items-center bg-gray-50 p-2 rounded"
              >
                <span>{item.name} - ${item.price.toFixed(2)}</span>
                <button
                  onClick={() => removeFromCart(index)}
                  className="text-red-600 text-sm hover:underline"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function useCart() {
  const addToOrder = (name: string, price: number) => {
    const storedCart = localStorage.getItem('pizza_cart');
    const cart: CartItem[] = storedCart ? JSON.parse(storedCart) : [];
    cart.push({ name, price });
    localStorage.setItem('pizza_cart', JSON.stringify(cart));
    alert(`${name} added to cart!`);
  };

  return { addToOrder };
}
