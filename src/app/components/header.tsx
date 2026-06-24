import { LogOut, Menu, Search, ShoppingCart, User, X, Sparkles, ChevronDown, LayoutDashboard, Bell } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router";
import { useAuth } from "../context/auth-context";
import { useCart } from "../context/cart-context";

const API_BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

export function Header() {
  const { getTotalItems } = useCart();
  const { isAuthenticated, user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [notifCount, setNotifCount] = useState(0);
  const [userReturnNotif, setUserReturnNotif] = useState(0);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const location = useLocation();

  // Admin: fetch admin notification counts
  useEffect(() => {
    if (user?.email !== "admin@gmail.com") return;
    const fetchNotifs = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/notifications`);
        if (res.ok) { const data = await res.json(); setNotifCount(data.data?.total || 0); }
      } catch { /* silent */ }
    };
    fetchNotifs();
    const interval = setInterval(fetchNotifs, 30000);
    return () => clearInterval(interval);
  }, [user]);

  // Regular user: fetch unread return status updates
  useEffect(() => {
    if (!user || user.email === "admin@gmail.com") return;
    const fetchUserNotifs = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/returns?email=${encodeURIComponent(user.email)}`);
        if (res.ok) {
          const data = await res.json();
          const unread = (data.data || []).filter((r: any) => !r.user_read && r.status !== "pending").length;
          setUserReturnNotif(unread);
        }
      } catch { /* silent */ }
    };
    fetchUserNotifs();
    const interval = setInterval(fetchUserNotifs, 30000);
    return () => clearInterval(interval);
  }, [user]);

  // Close mobile menu on route change
  useEffect(() => { setMobileMenuOpen(false); setUserMenuOpen(false); }, [location.pathname]);

  // Shadow on scroll
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close user dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node))
        setUserMenuOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
    }
  };

  const navLinks = [
    { to: "/products?category=shoes", label: "Shoes" },
    { to: "/products?category=clothes", label: "Clothes" },
    { to: "/products?gender=mens", label: "Men" },
    { to: "/products?gender=womens", label: "Women" },
  ];

  return (
    <>
      <style>{`
        @keyframes headerSlideDown {
          from { transform: translateY(-100%); opacity: 0; }
          to   { transform: translateY(0);     opacity: 1; }
        }
        @keyframes cartBounce {
          0%,100% { transform: scale(1); }
          40%      { transform: scale(1.35); }
          70%      { transform: scale(0.9); }
        }
        @keyframes dropdownFade {
          from { opacity: 0; transform: translateY(-8px) scale(0.97); }
          to   { opacity: 1; transform: translateY(0)   scale(1); }
        }
        @keyframes mobileSlide {
          from { opacity: 0; transform: translateY(-12px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes pulse-dot {
          0%,100% { box-shadow: 0 0 0 0 rgba(251,100,27,0.5); }
          50%      { box-shadow: 0 0 0 6px rgba(251,100,27,0); }
        }
        @keyframes bellRing {
          0%,100% { transform: rotate(0); }
          20%     { transform: rotate(-15deg); }
          40%     { transform: rotate(15deg); }
          60%     { transform: rotate(-10deg); }
          80%     { transform: rotate(10deg); }
        }
        .nav-link {
          position: relative;
          padding-bottom: 2px;
        }
        .nav-link::after {
          content: '';
          position: absolute;
          bottom: -2px; left: 0;
          width: 0; height: 2px;
          background: #fde047;
          border-radius: 2px;
          transition: width 0.25s ease;
        }
        .nav-link:hover::after { width: 100%; }
        .search-bar-glow:focus-within {
          box-shadow: 0 0 0 3px rgba(40,116,240,0.25);
        }
      `}</style>

      <header
        className="sticky top-0 z-50 transition-shadow duration-300"
        style={{
          background: "linear-gradient(135deg,#1a3a6e 0%,#2874f0 60%,#1565c0 100%)",
          boxShadow: scrolled ? "0 4px 24px rgba(0,0,0,0.22)" : "0 2px 8px rgba(0,0,0,0.12)",
          animation: "headerSlideDown 0.45s cubic-bezier(0.22,1,0.36,1)",
        }}
      >
        {/* Main bar */}
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex items-center gap-4">

            {/* Logo */}
            <Link to="/" className="flex-shrink-0 group">
              <div className="text-white transition-transform duration-200 group-hover:scale-105">
                <div className="flex items-baseline gap-1">
                  <span className="text-xl font-black tracking-tight">Urban</span>
                  <span className="text-xl font-black tracking-tight text-yellow-300"> Threads</span>
                  <Sparkles className="w-3.5 h-3.5 text-yellow-300 mb-1 ml-0.5 opacity-80" />
                </div>
                <p className="text-[10px] text-blue-200 italic -mt-1">Style · Quality · Value</p>
              </div>
            </Link>

            {/* Search */}
            <form onSubmit={handleSearch} className="flex-1 max-w-2xl">
              <div
                className="flex items-center bg-white rounded-sm overflow-hidden transition-all duration-200 search-bar-glow"
                style={{ boxShadow: searchFocused ? "0 0 0 3px rgba(253,224,71,0.5)" : "0 1px 4px rgba(0,0,0,0.1)" }}
              >
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => setSearchFocused(false)}
                  placeholder="Search for products, brands and more"
                  className="flex-1 px-4 py-2.5 text-sm text-gray-700 outline-none"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-yellow-400 hover:bg-yellow-300 transition-colors duration-150"
                >
                  <Search className="w-5 h-5 text-blue-800" />
                </button>
              </div>
            </form>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-5 text-white text-sm font-semibold flex-shrink-0">
              {navLinks.map(l => (
                <Link key={l.to} to={l.to} className="nav-link hover:text-yellow-300 transition-colors duration-150 whitespace-nowrap">
                  {l.label}
                </Link>
              ))}
              {user?.email === "admin@gmail.com" && (
                <Link to="/admin" className="nav-link hover:text-yellow-300 transition-colors duration-150">Admin</Link>
              )}
            </nav>

            {/* Right Actions */}
            <div className="flex items-center gap-3 flex-shrink-0">

              {/* Cart — hidden for admin */}
              {user?.email !== "admin@gmail.com" && (
                <Link to="/cart"
                  className="relative flex flex-col items-center text-white hover:text-yellow-300 transition-colors duration-150 group">
                  <div className="relative">
                    <ShoppingCart className="w-6 h-6 transition-transform duration-200 group-hover:scale-110" />
                    {getTotalItems() > 0 && (
                      <span className="absolute -top-2 -right-2 bg-yellow-400 text-blue-900 text-xs font-black rounded-full w-5 h-5 flex items-center justify-center"
                        style={{ animation: "cartBounce 0.4s ease" }}>
                        {getTotalItems()}
                      </span>
                    )}
                  </div>
                  <span className="text-xs hidden md:block">Cart</span>
                </Link>
              )}

              {/* User return notification bell */}
              {user && user.email !== "admin@gmail.com" && userReturnNotif > 0 && (
                <Link to="/orders"
                  className="relative flex flex-col items-center text-yellow-300 hover:text-yellow-200 transition-colors duration-150 group">
                  <div className="relative">
                    <Bell className="w-6 h-6 transition-transform duration-200 group-hover:scale-110" style={{ animation: "bellRing 1s ease" }} />
                    <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-black rounded-full w-5 h-5 flex items-center justify-center">
                      {userReturnNotif}
                    </span>
                  </div>
                  <span className="text-xs hidden md:block">Updates</span>
                </Link>
              )}
              {/* Admin dashboard shortcut */}
              {user?.email === "admin@gmail.com" && (
                <>
                  <Link to="/admin" className="relative flex flex-col items-center text-yellow-300 hover:text-yellow-200 transition-colors duration-150 group">
                    <div className="relative">
                      <Bell className="w-6 h-6 transition-transform duration-200 group-hover:scale-110" />
                      {notifCount > 0 && (
                        <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-black rounded-full w-5 h-5 flex items-center justify-center">
                          {notifCount > 99 ? "99+" : notifCount}
                        </span>
                      )}
                    </div>
                    <span className="text-xs hidden md:block">Alerts</span>
                  </Link>
                  <Link to="/admin" className="relative flex flex-col items-center text-yellow-300 hover:text-yellow-200 transition-colors duration-150 group">
                    <LayoutDashboard className="w-6 h-6 transition-transform duration-200 group-hover:scale-110" />
                    <span className="text-xs hidden md:block">Dashboard</span>
                  </Link>
                </>
              )}

              {/* Auth — Desktop */}
              <div className="hidden md:flex items-center gap-2">
                {isAuthenticated ? (
                  <div className="relative" ref={userMenuRef}>
                    <button
                      onClick={() => setUserMenuOpen(o => !o)}
                      className="flex items-center gap-1.5 text-white hover:text-yellow-300 transition-colors duration-150 group"
                    >
                      <div className="w-8 h-8 rounded-full bg-yellow-400 text-blue-900 font-black text-sm flex items-center justify-center transition-transform duration-200 group-hover:scale-110">
                        {user?.username?.[0]?.toUpperCase()}
                      </div>
                      <span className="text-xs font-semibold">{user?.username?.split(" ")[0]}</span>
                      <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${userMenuOpen ? "rotate-180" : ""}`} />
                    </button>

                    {userMenuOpen && (
                      <div
                        className="absolute right-0 top-full mt-2 w-44 bg-white rounded-xl shadow-2xl border border-gray-100 overflow-hidden"
                        style={{ animation: "dropdownFade 0.2s ease" }}
                      >
                        <div className="px-4 py-3 border-b bg-blue-50">
                          <p className="text-xs font-black text-gray-800">{user?.username}</p>
                          <p className="text-xs text-gray-400 truncate">{user?.email}</p>
                        </div>
                        <Link to="/orders" className="flex items-center justify-between px-4 py-2.5 text-sm text-gray-700 hover:bg-blue-50 transition-colors">
                          <span className="flex items-center gap-2">📦 My Orders</span>
                          {userReturnNotif > 0 && (
                            <span className="bg-red-500 text-white text-xs font-black rounded-full w-5 h-5 flex items-center justify-center">
                              {userReturnNotif}
                            </span>
                          )}
                        </Link>
                        <Link to="/profile" className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-blue-50 transition-colors">
                          <User className="w-4 h-4" /> Profile
                        </Link>
                        <button
                          onClick={() => { logout(); setUserMenuOpen(false); }}
                          className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition-colors border-t"
                        >
                          <LogOut className="w-4 h-4" /> Logout
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <Link
                      to="/login"
                      className="bg-white text-blue-600 font-black px-5 py-1.5 rounded-sm text-sm transition-all duration-200 hover:bg-yellow-300 hover:text-blue-800 hover:scale-105 active:scale-95"
                    >
                      Login
                    </Link>
                    <Link
                      to="/signup"
                      className="border-2 border-white text-white font-black px-5 py-1.5 rounded-sm text-sm transition-all duration-200 hover:bg-white hover:text-blue-700 hover:scale-105 active:scale-95"
                    >
                      Sign Up
                    </Link>
                  </div>
                )}
              </div>

              {/* Mobile hamburger */}
              <button
                className="md:hidden text-white transition-transform duration-200 hover:scale-110 active:scale-90"
                onClick={() => setMobileMenuOpen(o => !o)}
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Category strip */}
        <div className="hidden md:block border-t border-blue-500/40" style={{ background: "rgba(0,0,0,0.15)" }}>
          <div className="max-w-7xl mx-auto px-4">
            <div className="flex items-center gap-8 py-1.5 text-white text-xs font-medium overflow-x-auto">
              <Link to="/products" className="hover:text-yellow-300 whitespace-nowrap transition-colors nav-link">🛍️ All Products</Link>
              <Link to="/products?category=shoes&gender=mens" className="hover:text-yellow-300 whitespace-nowrap transition-colors nav-link">👟 Men's Shoes</Link>
              <Link to="/products?category=shoes&gender=womens" className="hover:text-yellow-300 whitespace-nowrap transition-colors nav-link">👠 Women's Shoes</Link>
              <Link to="/products?category=clothes&gender=mens" className="hover:text-yellow-300 whitespace-nowrap transition-colors nav-link">👕 Men's Clothes</Link>
              <Link to="/products?category=clothes&gender=womens" className="hover:text-yellow-300 whitespace-nowrap transition-colors nav-link">👗 Women's Clothes</Link>
              <span className="ml-auto text-yellow-300 whitespace-nowrap animate-pulse">🔥 Free Delivery on orders above ₹499</span>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white shadow-xl" style={{ animation: "mobileSlide 0.25s ease" }}>
            <div className="px-4 py-3 space-y-1">
              {navLinks.map(l => (
                <Link key={l.to} to={l.to} className="block text-gray-700 font-medium py-2.5 border-b border-gray-100 hover:text-blue-600 transition-colors" onClick={() => setMobileMenuOpen(false)}>
                  {l.label}
                </Link>
              ))}
              {isAuthenticated ? (
                <>
                  <Link to="/orders" className="flex items-center justify-between text-gray-700 py-2.5 border-b border-gray-100 hover:text-blue-600 transition-colors" onClick={() => setMobileMenuOpen(false)}>
                    <span>📦 My Orders</span>
                    {userReturnNotif > 0 && (
                      <span className="bg-red-500 text-white text-xs font-black rounded-full w-5 h-5 flex items-center justify-center">
                        {userReturnNotif}
                      </span>
                    )}
                  </Link>
                  <Link to="/profile" className="block text-gray-700 py-2.5 border-b border-gray-100 hover:text-blue-600 transition-colors" onClick={() => setMobileMenuOpen(false)}>👤 Profile</Link>
                  <button onClick={() => { logout(); setMobileMenuOpen(false); }} className="w-full text-left text-red-500 py-2.5 font-medium hover:text-red-700 transition-colors">🚪 Logout</button>
                </>
              ) : (
                <div className="flex gap-3 pt-3">
                  <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="flex-1 bg-blue-600 text-white text-center py-2.5 rounded-lg font-black text-sm hover:bg-blue-700 transition-colors">Login</Link>
                  <Link to="/signup" onClick={() => setMobileMenuOpen(false)} className="flex-1 border-2 border-blue-600 text-blue-600 text-center py-2.5 rounded-lg font-black text-sm hover:bg-blue-50 transition-colors">Sign Up</Link>
                </div>
              )}
            </div>
          </div>
        )}
      </header>
    </>
  );
}
