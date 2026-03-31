import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import { ProductCard } from "../components/product-card";
import { Product } from "../context/cart-context";

const API_BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

export function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const categoryFromUrl = searchParams.get("category");
  const genderFromUrl = searchParams.get("gender");

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedCategory, setSelectedCategory] = useState<string>(
    categoryFromUrl || "all"
  );
  const [selectedGender, setSelectedGender] = useState<string>(
    genderFromUrl || "all"
  );
  const [sortBy, setSortBy] = useState<string>("name");

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch(`${API_BASE}/api/products`);
        const data = await response.json();
        if (response.ok && data.success) {
          setProducts(data.data);
        } else {
          setError(data.error || "Failed to load products from backend");
        }
      } catch (err) {
        setError("Unable to load products from backend. Please check server.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const filteredAndSortedProducts = useMemo(() => {
    let filtered = products;

    if (selectedCategory !== "all") {
      filtered = filtered.filter((p) => p.category === selectedCategory);
    }

    if (selectedGender !== "all") {
      filtered = filtered.filter((p) => p.gender === selectedGender);
    }

    const sorted = [...filtered].sort((a, b) => {
      switch (sortBy) {
        case "price-low":
          return a.price - b.price;
        case "price-high":
          return b.price - a.price;
        case "name":
        default:
          return a.name.localeCompare(b.name);
      }
    });

    return sorted;
  }, [products, selectedCategory, selectedGender, sortBy]);

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
    if (category === "all") {
      searchParams.delete("category");
    } else {
      searchParams.set("category", category);
    }
    setSearchParams(searchParams);
  };

  const handleGenderChange = (gender: string) => {
    setSelectedGender(gender);
    if (gender === "all") {
      searchParams.delete("gender");
    } else {
      searchParams.set("gender", gender);
    }
    setSearchParams(searchParams);
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 text-center">
        <h1 className="text-3xl font-semibold mb-4">Loading products...</h1>
        <p className="text-zinc-500">Please wait while we fetch products.</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <h1 className="text-4xl mb-8">All Products</h1>
      {error && (
        <div className="mb-6 rounded-lg bg-yellow-100 p-4 text-yellow-800">
          {error}
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4 mb-8 pb-8 border-b">
        <div className="flex-1">
          <label className="block text-sm text-zinc-600 mb-2">
            Category
          </label>
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => handleCategoryChange("all")}
              className={`px-4 py-2 rounded-lg border transition-colors ${
                selectedCategory === "all"
                  ? "bg-zinc-900 text-white border-zinc-900"
                  : "bg-white text-zinc-900 border-zinc-300 hover:bg-zinc-50"
              }`}
            >
              All
            </button>
            <button
              onClick={() => handleCategoryChange("shoes")}
              className={`px-4 py-2 rounded-lg border transition-colors ${
                selectedCategory === "shoes"
                  ? "bg-zinc-900 text-white border-zinc-900"
                  : "bg-white text-zinc-900 border-zinc-300 hover:bg-zinc-50"
              }`}
            >
              Shoes
            </button>
            <button
              onClick={() => handleCategoryChange("clothes")}
              className={`px-4 py-2 rounded-lg border transition-colors ${
                selectedCategory === "clothes"
                  ? "bg-zinc-900 text-white border-zinc-900"
                  : "bg-white text-zinc-900 border-zinc-300 hover:bg-zinc-50"
              }`}
            >
              Clothes
            </button>
          </div>
        </div>

        <div className="flex-1">
          <label className="block text-sm text-zinc-600 mb-2">
            Gender
          </label>
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => handleGenderChange("all")}
              className={`px-4 py-2 rounded-lg border transition-colors ${
                selectedGender === "all"
                  ? "bg-zinc-900 text-white border-zinc-900"
                  : "bg-white text-zinc-900 border-zinc-300 hover:bg-zinc-50"
              }`}
            >
              All
            </button>
            <button
              onClick={() => handleGenderChange("mens")}
              className={`px-4 py-2 rounded-lg border transition-colors ${
                selectedGender === "mens"
                  ? "bg-zinc-900 text-white border-zinc-900"
                  : "bg-white text-zinc-900 border-zinc-300 hover:bg-zinc-50"
              }`}
            >
              Mens
            </button>
            <button
              onClick={() => handleGenderChange("womens")}
              className={`px-4 py-2 rounded-lg border transition-colors ${
                selectedGender === "womens"
                  ? "bg-zinc-900 text-white border-zinc-900"
                  : "bg-white text-zinc-900 border-zinc-300 hover:bg-zinc-50"
              }`}
            >
              Womens
            </button>

          </div>
        </div>

        <div>
          <label htmlFor="sort" className="block text-sm text-zinc-600 mb-2">
            Sort By
          </label>
          <select
            id="sort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-4 py-2 rounded-lg border border-zinc-300 bg-white"
          >
            <option value="name">Name</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredAndSortedProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      {filteredAndSortedProducts.length === 0 && (
        <div className="text-center py-12">
          <p className="text-zinc-500">No products found.</p>
        </div>
      )}
    </div>
  );
}
