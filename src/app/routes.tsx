import { createBrowserRouter } from "react-router";
import { RootLayout } from "./components/root-layout";
import { AdminPage } from "./pages/admin-page";
import { CartPage } from "./pages/cart-page";
import { CheckoutPage } from "./pages/checkout-page";
import { ContactPage } from "./pages/contact-page";
import { HomePage } from "./pages/home-page";
import { LoginPage } from "./pages/login-page";
import { NotFoundPage } from "./pages/not-found-page";
import { OrdersPage } from "./pages/orders-page";
import { ProductDetailPage } from "./pages/product-detail-page";
import { ProductsPage } from "./pages/products-page";
import { ProfilePage } from "./pages/profile-page";
import { SignupPage } from "./pages/signup-page";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: RootLayout,
    children: [
      { index: true,          Component: HomePage },
      { path: "products",     Component: ProductsPage },
      { path: "products/:id", Component: ProductDetailPage },
      { path: "cart",         Component: CartPage },
      { path: "checkout",     Component: CheckoutPage },
      { path: "login",        Component: LoginPage },
      { path: "signup",       Component: SignupPage },
      { path: "profile",      Component: ProfilePage },
      { path: "orders",       Component: OrdersPage },
      { path: "contact",      Component: ContactPage },
      { path: "*",            Component: NotFoundPage },
    ],
  },
  {
    path: "/admin",
    Component: AdminPage,
  },
]);
