import { Minus, Plus, Trash2 } from "lucide-react";
import { Link } from "react-router";
import { useCart } from "../context/cart-context";
import { formatRupees } from "../currency";

export function CartPage() {
  const { items, removeFromCart, updateQuantity, getTotalPrice } = useCart();

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 text-center">
        <h1 className="text-4xl mb-4">Your Cart is Empty</h1>
        <p className="text-zinc-600 mb-8">
          Add some products to get started!
        </p>
        <Link
          to="/products"
          className="inline-block bg-zinc-900 text-white px-8 py-3 rounded-lg hover:bg-zinc-800 transition-colors"
        >
          Shop Now
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <h1 className="text-4xl mb-8">Shopping Cart</h1>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <div
              key={`${item.product.id}-${item.size}-${item.color}`}
              className="bg-white border rounded-lg p-4 flex gap-4"
            >
              <img
                src={item.product.image}
                alt={item.product.name}
                className="w-24 h-24 object-cover rounded"
              />

              <div className="flex-1">
                <h3 className="mb-1">{item.product.name}</h3>
                <p className="text-sm text-zinc-600 mb-2">
                  Size: {item.size}
                </p>
                <p className="text-zinc-900">
                  {formatRupees(item.product.price)}
                </p>
              </div>

              <div className="flex flex-col items-end justify-between">
                <button
                  onClick={() =>
                    removeFromCart(item.product.id, item.size, item.color)
                  }
                  className="text-red-600 hover:text-red-700"
                >
                  <Trash2 className="w-5 h-5" />
                </button>

                <div className="flex items-center gap-2 border rounded-lg">
                  <button
                    onClick={() =>
                      updateQuantity(
                        item.product.id,
                        item.size,
                        item.color,
                        item.quantity - 1
                      )
                    }
                    className="p-2 hover:bg-zinc-100 rounded-l-lg"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-4">{item.quantity}</span>
                  <button
                    onClick={() =>
                      updateQuantity(
                        item.product.id,
                        item.size,
                        item.color,
                        item.quantity + 1
                      )
                    }
                    className="p-2 hover:bg-zinc-100 rounded-r-lg"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="bg-zinc-50 border rounded-lg p-6 sticky top-24">
            <h2 className="text-2xl mb-6">Order Summary</h2>

            <div className="space-y-3 mb-6 pb-6 border-b">
              <div className="flex justify-between">
                <span className="text-zinc-600">Subtotal</span>
                <span>{formatRupees(getTotalPrice())}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-600">Shipping</span>
                <span>Free</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-600">Tax</span>
                <span>{formatRupees(getTotalPrice() * 0.08)}</span>
              </div>
            </div>

            <div className="flex justify-between mb-6">
              <span className="text-xl">Total</span>
              <span className="text-xl">
                {formatRupees(getTotalPrice() * 1.08)}
              </span>
            </div>

            <Link
              to="/checkout"
              className="block w-full bg-zinc-900 text-white py-3 rounded-lg hover:bg-zinc-800 transition-colors text-center"
            >
              Proceed to Checkout
            </Link>

            <Link
              to="/products"
              className="block w-full text-center text-zinc-600 hover:text-zinc-900 mt-4"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
