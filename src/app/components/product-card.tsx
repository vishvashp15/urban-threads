import { Link } from "react-router";
import { Product } from "../context/cart-context";
import { formatRupees } from "../currency";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  return (
    <Link
      to={`/products/${product.id}`}
      className="group block bg-white rounded-lg overflow-hidden border hover:shadow-lg transition-shadow"
    >
      <div className="aspect-square overflow-hidden bg-zinc-100 relative">
        <img
          src={product.image}
          alt={product.name}
          className={`w-full h-full object-cover transition-transform duration-300 ${product.stock <= 0 ? "opacity-60" : "group-hover:scale-105"}`}
        />
        {product.stock <= 0 && (
          <div className="absolute top-2 right-2 bg-red-600 text-white text-xs px-2 py-1 rounded shadow">
            Out of Stock
          </div>
        )}
      </div>
      <div className="p-4">
        <p className="text-sm text-zinc-500 uppercase mb-1">
          {product.category} • {product.gender}
        </p>
        <p className="mb-2">{product.name}</p>
        <p className="text-zinc-900">{formatRupees(product.price)}</p>
      </div>
    </Link>
  );
}
