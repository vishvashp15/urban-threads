import { Outlet } from "react-router";
import { Header } from "./header";
import { CartProvider } from "../context/cart-context";

export function RootLayout() {
  return (
    <CartProvider>
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1">
          <Outlet />
        </main>
        <footer className="bg-zinc-900 text-white py-8">
          <div className="max-w-7xl mx-auto px-4 text-center">
            <p>&copy; 2026 StyleShop. All rights reserved.</p>
          </div>
        </footer>
      </div>
    </CartProvider>
  );
}
