'use client';

import { useEffect, useState } from 'react';
import { getPizzas, deletePizza, Pizza } from '@/lib/pizzaService';
import PizzaCard from '@/components/PizzaCard';
import AddPizzaForm from '@/components/AddPizzaForm';
import EditPizzaForm from '@/components/EditPizzaForm';
import Cart from '@/components/Cart';
import { useCart } from '@/components/Cart';

export default function MenuPage() {
  const [pizzas, setPizzas] = useState<Pizza[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [selectedPizza, setSelectedPizza] = useState<Pizza | null>(null);
  const { addToOrder } = useCart();

  const loadPizzas = async () => {
    try {
      const data = await getPizzas();
      setPizzas(data);
    } catch (error) {
      console.error('Failed to load pizzas:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadPizzas();
  }, []);

  const handleEdit = (pizza: Pizza) => {
    setSelectedPizza(pizza);
    setShowEditForm(true);
  };

  const handleDelete = async (id: string) => {
    try {
      await deletePizza(id);
      await loadPizzas();
    } catch (error) {
      console.error('Failed to delete pizza:', error);
    }
  };

  const handleAddSuccess = async () => {
    setShowAddForm(false);
    await loadPizzas();
  };

  const handleEditSuccess = async () => {
    setShowEditForm(false);
    setSelectedPizza(null);
    await loadPizzas();
  };

  return (
    <main className="max-w-6xl mx-auto px-4 py-8">
      <section>
        <h2 className="text-3xl font-bold text-red-600 mb-6">Our Signature Pizzas</h2>

        <Cart onCheckout={() => {}} />

        <button
          onClick={() => setShowAddForm(true)}
          className="mb-6 bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg transition font-semibold"
        >
          ➕ Add New Pizza
        </button>

        {isLoading ? (
          <div className="text-center py-12">
            <p className="text-lg">Loading pizzas...</p>
          </div>
        ) : pizzas.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg">
            <p className="text-lg text-gray-600 mb-4">No pizzas yet!</p>
            <p className="text-gray-500">Be the first to add a delicious pizza to our menu.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {pizzas.map((pizza) => (
              <PizzaCard
                key={pizza.id}
                pizza={pizza}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onAddToCart={addToOrder}
              />
            ))}
          </div>
        )}
      </section>

      {showAddForm && (
        <AddPizzaForm
          onSuccess={handleAddSuccess}
          onCancel={() => setShowAddForm(false)}
        />
      )}

      {showEditForm && selectedPizza && (
        <EditPizzaForm
          pizza={selectedPizza}
          onSuccess={handleEditSuccess}
          onCancel={() => {
            setShowEditForm(false);
            setSelectedPizza(null);
          }}
        />
      )}
    </main>
  );
}
