import { useEffect, useState } from "react";
import { Link } from "react-router";
import { ProductCard } from "../components/product-card";

export function HomePage() {
  const [featuredProducts, setFeaturedProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeaturedProducts = async () => {
      try {
        const API_BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";
        const response = await fetch(`${API_BASE}/api/products`);
        const data = await response.json();
        if (response.ok && data.success) {
          setFeaturedProducts(data.data.slice(0, 6));
        }
      } catch (err) {
        console.error("Failed to load featured products", err);
      } finally {
        setLoading(false);
      }
    };
    fetchFeaturedProducts();
  }, []);

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-zinc-100 to-zinc-200 py-20">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h1 className="text-5xl md:text-6xl mb-6">
            Discover Your Style
          </h1>
          <p className="text-xl text-zinc-600 mb-8 max-w-2xl mx-auto">
            Shop the latest trends in shoes and clothing. Quality fashion at
            affordable prices.
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Link
              to="/products?category=shoes"
              className="bg-zinc-900 text-white px-8 py-3 rounded-lg hover:bg-zinc-800 transition-colors"
            >
              Shop Shoes
            </Link>
            <Link
              to="/products?category=clothes"
              className="bg-white text-zinc-900 px-8 py-3 rounded-lg border border-zinc-300 hover:bg-zinc-50 transition-colors"
            >
              Shop Clothes
            </Link>
            <Link
              to="/products?gender=mens"
              className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-500 transition-colors"
            >
              Shop Mens
            </Link>
            <Link
              to="/products?gender=womens"
              className="bg-pink-600 text-white px-8 py-3 rounded-lg hover:bg-pink-500 transition-colors"
            >
              Shop Womens
            </Link>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-8">
            <Link
              to="/products?category=shoes"
              className="relative h-80 rounded-lg overflow-hidden group"
            >
              <img
                src="https://images.unsplash.com/photo-1731132198530-e4b2dc51d511?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxydW5uaW5nJTIwc25lYWtlcnMlMjB3aGl0ZSUyMGJhY2tncm91bmR8ZW58MXx8fHwxNzcxODY0MTk0fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
                alt="Shoes"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                <div className="text-center text-white">
                  <h2 className="text-4xl mb-2">Shoes</h2>
                  <p className="text-lg">Step into comfort</p>
                </div>
              </div>
            </Link>

            <Link
              to="/products?category=clothes"
              className="relative h-80 rounded-lg overflow-hidden group"
            >
              <img
                src="https://images.unsplash.com/photo-1721111259873-5a13f7fcd67b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxob29kaWUlMjBzdHJlZXR3ZWFyJTIwZmFzaGlvbnxlbnwxfHx8fDE3NzE4NDYwNzl8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
                alt="Clothes"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                <div className="text-center text-white">
                  <h2 className="text-4xl mb-2">Clothes</h2>
                  <p className="text-lg">Express yourself</p>
                </div>
              </div>
            </Link>
            <Link
              to="/products?gender=mens"
              className="relative h-80 rounded-lg overflow-hidden group"
            >
              <img
                src="/men.jpg"
                alt="Mens"
                className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                <div className="text-center text-white">
                  <h2 className="text-4xl mb-2">Mens</h2>
                  <p className="text-lg">New arrivals for mens</p>
                </div>
              </div>
            </Link>
            <Link
              to="/products?gender=womens"
              className="relative h-80 rounded-lg overflow-hidden group"
            >
              <img
                src="/women.jpg"
                alt="Womens"
                className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                <div className="text-center text-white">
                  <h2 className="text-4xl mb-2">Womens</h2>
                  <p className="text-lg">Fresh collection for womens</p>
                </div>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16 bg-zinc-50">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-3xl text-center mb-12">
            Featured Products
          </h2>
          {loading ? (
            <div className="text-center py-12"><p className="text-zinc-500">Loading featured products...</p></div>
          ) : featuredProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12"><p className="text-zinc-500">No products found.</p></div>
          )}
          <div className="text-center">
            <Link
              to="/products"
              className="inline-block bg-zinc-900 text-white px-8 py-3 rounded-lg hover:bg-zinc-800 transition-colors"
            >
              View All Products
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
