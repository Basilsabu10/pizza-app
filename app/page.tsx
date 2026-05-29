'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { getPizzas, Pizza } from '@/lib/pizzaService';

export default function Home() {
  const [pizzas, setPizzas] = useState<Pizza[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchPizzas = async () => {
      try {
        const data = await getPizzas();
        setPizzas(data.slice(0, 3));
      } catch (error) {
        console.error('Failed to fetch pizzas:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchPizzas();
  }, []);

  return (
    <main className="max-w-6xl mx-auto px-4 py-8">
      <section className="text-center py-12">
        <h2 className="text-4xl font-bold text-red-600 mb-4">
          Welcome to Slice of Heaven
        </h2>
        <p className="text-lg mb-8 max-w-2xl mx-auto">
          Crafted with love, made with the finest ingredients. Every slice is a taste of heaven.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {isLoading ? (
            <div className="col-span-full text-center py-8">Loading pizzas...</div>
          ) : pizzas.length > 0 ? (
            pizzas.map((pizza) => (
              <div
                key={pizza.id}
                className="relative w-full h-64 rounded-lg overflow-hidden shadow-lg"
              >
                <Image
                  src={pizza.imageUrl}
                  alt={pizza.name}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                />
              </div>
            ))
          ) : (
            <div className="col-span-full text-center py-8">
              No pizzas yet. Be the first to add one!
            </div>
          )}
        </div>

        <Link
          href="/menu"
          className="inline-block bg-red-600 text-white px-8 py-3 rounded-lg hover:bg-red-700 transition text-lg font-semibold"
        >
          View Our Menu
        </Link>
      </section>

      <section className="bg-white rounded-lg shadow-md p-12 my-12">
        <h3 className="text-2xl font-bold text-red-600 text-center mb-6">
          About Us
        </h3>
        <p className="text-gray-700 text-center mb-4 max-w-2xl mx-auto">
          At Slice of Heaven, we believe that great pizza brings people together. Since 2026, we&apos;ve
          been dedicated to serving the freshest, most delicious pizzas in the area. Our chefs use only
          the finest ingredients, from authentic San Marzano tomatoes to premium mozzarella.
        </p>
        <p className="text-gray-700 text-center max-w-2xl mx-auto">
          Whether you&apos;re looking for a classic Margherita or a bold, spicy Sicilian, we have something
          for everyone. We take pride in every pizza we create, ensuring that each bite is perfection.
        </p>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <div className="bg-white rounded-lg shadow-md p-6 text-center">
          <h4 className="text-xl font-bold text-red-600 mb-3">🚚 Fast Delivery</h4>
          <p className="text-gray-600">
            Quick and reliable delivery straight to your door, hot and fresh.
          </p>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6 text-center">
          <h4 className="text-xl font-bold text-red-600 mb-3">🌟 Premium Quality</h4>
          <p className="text-gray-600">
            Made with the finest, freshest ingredients sourced from trusted suppliers.
          </p>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6 text-center">
          <h4 className="text-xl font-bold text-red-600 mb-3">👨‍🍳 Expert Chefs</h4>
          <p className="text-gray-600">
            Crafted by experienced pizza makers who care about every detail.
          </p>
        </div>
      </section>
    </main>
  );
}
