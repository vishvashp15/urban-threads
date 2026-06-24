import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import { ProductCard } from "../components/product-card";
import { Product } from "../context/cart-context";
import { SlidersHorizontal, X } from "lucide-react";

const API_BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

export function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const categoryFromUrl = searchParams.get("category");
  const genderFromUrl   = searchParams.get("gender");
  const searchFromUrl   = searchParams.get("search");

  const [products, setProducts]               = useState<Product[]>([]);
  const [loading, setLoading]                 = useState(true);
  const [error, setError]                     = useState("");
  const [selectedCategory, setSelectedCategory] = useState(categoryFromUrl || "all");
  const [selectedGender, setSelectedGender]   = useState(genderFromUrl || "all");
  const [sortBy, setSortBy]                   = useState("name");
  const [showMobileFilter, setShowMobileFilter] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res  = await fetch(`${API_BASE}/api/products`);
        const data = await res.json();
        if (res.ok && data.success) setProducts(data.data);
        else setError(data.error || "Failed to load products");
      } catch { setError("Unable to connect to server."); }
      finally { setLoading(false); }
    })();
  }, []);

  useEffect(() => {
    setSelectedCategory(categoryFromUrl || "all");
    setSelectedGender(genderFromUrl || "all");
  }, [categoryFromUrl, genderFromUrl]);

  const filtered = useMemo(() => {
    let f = products;
    if (selectedCategory !== "all") f = f.filter(p => p.category === selectedCategory);
    if (selectedGender   !== "all") f = f.filter(p => p.gender   === selectedGender);
    if (searchFromUrl) f = f.filter(p => p.name.toLowerCase().includes(searchFromUrl.toLowerCase()));
    return [...f].sort((a, b) => {
      if (sortBy === "price-low")  return a.price - b.price;
      if (sortBy === "price-high") return b.price - a.price;
      return a.name.localeCompare(b.name);
    });
  }, [products, selectedCategory, selectedGender, sortBy, searchFromUrl]);

  const setFilter = (type: "category" | "gender", value: string) => {
    const p = new URLSearchParams(searchParams);
    if (value === "all") p.delete(type); else p.set(type, value);
    setSearchParams(p);
    if (type === "category") setSelectedCategory(value);
    else setSelectedGender(value);
  };

  const pageTitle = searchFromUrl
    ? `Results for "${searchFromUrl}"`
    : selectedCategory !== "all"
    ? `${selectedCategory.charAt(0).toUpperCase() + selectedCategory.slice(1)}`
    : selectedGender !== "all"
    ? `${selectedGender.charAt(0).toUpperCase() + selectedGender.slice(1)}'s`
    : "All Products";

  const CATS    = ["all", "shoes", "clothes"];
  const GENDERS = ["all", "mens", "womens"];
  const SORTS   = [
    { value: "name",       label: "Relevance" },
    { value: "price-low",  label: "Price ↑" },
    { value: "price-high", label: "Price ↓" },
  ];

  const FilterPanel = () => (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-black text-gray-500 uppercase tracking-widest mb-3">Category</p>
        <div className="space-y-1">
          {CATS.map(c => (
            <button key={c} onClick={() => { setFilter("category", c); setShowMobileFilter(false); }}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200"
              style={selectedCategory === c
                ? { background: "linear-gradient(135deg,#2874f0,#1565c0)", color: "#fff" }
                : { color: "#374151" }}
              onMouseEnter={e => { if (selectedCategory !== c) (e.currentTarget as HTMLElement).style.background = "#f0f7ff"; }}
              onMouseLeave={e => { if (selectedCategory !== c) (e.currentTarget as HTMLElement).style.background = ""; }}
            >
              <span>{c === "all" ? "🛍️" : c === "shoes" ? "👟" : "👕"}</span>
              {c === "all" ? "All Categories" : c.charAt(0).toUpperCase() + c.slice(1)}
            </button>
          ))}
        </div>
      </div>
      <div>
        <p className="text-xs font-black text-gray-500 uppercase tracking-widest mb-3">Gender</p>
        <div className="space-y-1">
          {GENDERS.map(g => (
            <button key={g} onClick={() => { setFilter("gender", g); setShowMobileFilter(false); }}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200"
              style={selectedGender === g
                ? { background: "linear-gradient(135deg,#e91e8c,#c2185b)", color: "#fff" }
                : { color: "#374151" }}
              onMouseEnter={e => { if (selectedGender !== g) (e.currentTarget as HTMLElement).style.background = "#fce4ec"; }}
              onMouseLeave={e => { if (selectedGender !== g) (e.currentTarget as HTMLElement).style.background = ""; }}
            >
              <span>{g === "all" ? "👥" : g === "mens" ? "👨" : "👩"}</span>
              {g === "all" ? "All" : g.charAt(0).toUpperCase() + g.slice(1)}
            </button>
          ))}
        </div>
      </div>
      {(selectedCategory !== "all" || selectedGender !== "all") && (
        <button onClick={() => { setFilter("category","all"); setFilter("gender","all"); }}
          className="w-full py-2 text-xs font-bold text-red-500 border border-red-200 rounded-lg hover:bg-red-50 transition-colors">
          ✕ Clear All Filters
        </button>
      )}
    </div>
  );

  return (
    <div className="min-h-screen py-4" style={{ background: "#f1f3f6" }}>
      <style>{`@keyframes fadeInUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}`}</style>
      <div className="max-w-7xl mx-auto px-4">

        {/* Top bar */}
        <div className="bg-white rounded-xl shadow-sm px-5 py-3 mb-4 flex items-center justify-between flex-wrap gap-3"
          style={{ borderLeft: "4px solid #2874f0" }}>
          <div>
            <h1 className="text-base font-black text-gray-800">{pageTitle}</h1>
            <p className="text-xs text-gray-400">{filtered.length} products found</p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs text-gray-500 font-semibold hidden sm:block">Sort:</span>
            {SORTS.map(s => (
              <button key={s.value} onClick={() => setSortBy(s.value)}
                className="text-xs px-3 py-1.5 rounded-lg border font-semibold transition-all duration-200 hover:scale-105 active:scale-95"
                style={sortBy === s.value
                  ? { background: "linear-gradient(135deg,#2874f0,#1565c0)", color: "#fff", border: "none" }
                  : { background: "#fff", color: "#555", borderColor: "#e0e0e0" }}>
                {s.label}
              </button>
            ))}
            <button onClick={() => setShowMobileFilter(true)}
              className="md:hidden flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg font-semibold text-white"
              style={{ background: "linear-gradient(135deg,#2874f0,#1565c0)" }}>
              <SlidersHorizontal className="w-3.5 h-3.5" /> Filters
            </button>
          </div>
        </div>

        <div className="flex gap-4">
          {/* Sidebar */}
          <aside className="hidden md:block w-52 flex-shrink-0">
            <div className="bg-white rounded-xl shadow-sm p-4 sticky top-24"
              style={{ borderTop: "3px solid #2874f0" }}>
              <p className="text-sm font-black text-gray-800 mb-4 flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-blue-600" /> FILTERS
              </p>
              <FilterPanel />
            </div>
          </aside>

          {/* Mobile Filter Drawer */}
          {showMobileFilter && (
            <div className="fixed inset-0 z-50 md:hidden" style={{ animation: "fadeInUp 0.2s ease" }}>
              <div className="absolute inset-0 bg-black/40" onClick={() => setShowMobileFilter(false)} />
              <div className="absolute bottom-0 left-0 right-0 bg-white rounded-t-2xl p-6 max-h-[80vh] overflow-y-auto">
                <div className="flex items-center justify-between mb-5">
                  <p className="font-black text-gray-800">Filters</p>
                  <button onClick={() => setShowMobileFilter(false)}><X className="w-5 h-5 text-gray-500" /></button>
                </div>
                <FilterPanel />
              </div>
            </div>
          )}

          {/* Products Grid */}
          <div className="flex-1">
            {error && <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">{error}</div>}
            {loading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {[...Array(8)].map((_, i) => (
                  <div key={i} className="bg-white rounded-xl h-72 animate-pulse" style={{ animationDelay: `${i * 0.07}s` }} />
                ))}
              </div>
            ) : filtered.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {filtered.map((product, i) => (
                  <div key={product.id} style={{ animation: `fadeInUp 0.4s ease ${i * 0.04}s both` }}>
                    <ProductCard product={product} />
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-xl p-16 text-center shadow-sm">
                <div className="text-6xl mb-4">🔍</div>
                <p className="text-gray-700 font-bold text-lg">No products found</p>
                <p className="text-gray-400 text-sm mt-1">Try changing your filters or search term</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
