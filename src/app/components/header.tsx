import { LogOut, Menu, ShoppingCart, User } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import { useAuth } from "../context/auth-context";
import { useCart } from "../context/cart-context";
import { Button } from "./ui/button";

export function Header() {
  const { getTotalItems } = useCart();
  const { isAuthenticated, user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMobileMenuOpen(false);
  };

  return (
    <header className="bg-white border-b sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Link to="/" className="text-2xl font-bold text-zinc-900">
            Urban Threads
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8">
            <Link to="/" className="text-zinc-700 hover:text-zinc-900">
              Home
            </Link>
            <Link
              to="/products?category=shoes"
              className="text-zinc-700 hover:text-zinc-900"
            >
              Shoes
            </Link>
            <Link
              to="/products?category=clothes"
              className="text-zinc-700 hover:text-zinc-900"
            >
              Clothes
            </Link>
            <Link
              to="/products"
              className="text-zinc-700 hover:text-zinc-900"
            >
              All Products
            </Link>
            {user?.email === "admin@gmail.com" && (
              <Link
                to="/admin"
                className="text-zinc-700 hover:text-zinc-900"
              >
                Admin
              </Link>
            )}
          </nav>

          <div className="flex items-center gap-4">
            <Link
              to="/cart"
              className="relative flex items-center gap-2 text-zinc-700 hover:text-zinc-900"
            >
              <ShoppingCart className="w-6 h-6" />
              {getTotalItems() > 0 && (
                <span className="absolute -top-2 -right-2 bg-zinc-900 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {getTotalItems()}
                </span>
              )}
            </Link>

            {/* Auth Actions - Desktop */}
            <div className="hidden md:flex items-center gap-3">
              {isAuthenticated ? (
                <>
                  <Link to="/orders" className="text-zinc-700 hover:text-zinc-900">
                    Orders
                  </Link>
                  <Link to="/profile" className="flex items-center gap-2 text-zinc-700 hover:text-zinc-900">
                    <User className="w-5 h-5" />
                    <span className="text-sm">{user?.username}</span>
                  </Link>
                  <Button
                    onClick={handleLogout}
                    variant="ghost"
                    size="sm"
                    className="text-zinc-700 hover:text-zinc-900"
                  >
                    <LogOut className="w-5 h-5" />
                  </Button>
                </>
              ) : (
                <>
                  <Link to="/login">
                    <Button variant="ghost" size="sm">
                      Login
                    </Button>
                  </Link>
                  <Link to="/signup">
                    <Button size="sm">Sign Up</Button>
                  </Link>
                </>
              )}
            </div>

            <button
              className="md:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              <Menu className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <nav className="md:hidden mt-4 pb-4 flex flex-col gap-4">
            <Link
              to="/"
              className="text-zinc-700 hover:text-zinc-900"
              onClick={() => setMobileMenuOpen(false)}
            >
              Home
            </Link>
            <Link
              to="/products?category=shoes"
              className="text-zinc-700 hover:text-zinc-900"
              onClick={() => setMobileMenuOpen(false)}
            >
              Shoes
            </Link>
            <Link
              to="/products?category=clothes"
              className="text-zinc-700 hover:text-zinc-900"
              onClick={() => setMobileMenuOpen(false)}
            >
              Clothes
            </Link>
            <Link
              to="/products"
              className="text-zinc-700 hover:text-zinc-900"
              onClick={() => setMobileMenuOpen(false)}
            >
              All Products
            </Link>
            {user?.email === "admin@gmail.com" && (
              <Link
                to="/admin"
                className="text-zinc-700 hover:text-zinc-900"
                onClick={() => setMobileMenuOpen(false)}
              >
                Admin
              </Link>
            )}
            
            {/* Mobile Auth Actions */}
            <div className="border-t pt-4 mt-4">
              {isAuthenticated ? (
                <>
                  <Link
                    to="/profile"
                    className="block text-zinc-700 hover:text-zinc-900 mb-3"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    My Profile
                  </Link>
                  <Button
                    onClick={handleLogout}
                    variant="outline"
                    className="w-full"
                  >
                    Logout
                  </Button>
                </>
              ) : (
                <>
                  <Link to="/login" onClick={() => setMobileMenuOpen(false)}>
                    <Button variant="outline" className="w-full mb-2">
                      Login
                    </Button>
                  </Link>
                  <Link to="/signup" onClick={() => setMobileMenuOpen(false)}>
                    <Button className="w-full">Sign Up</Button>
                  </Link>
                </>
              )}
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}
