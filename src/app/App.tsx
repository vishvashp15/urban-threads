import { RouterProvider } from "react-router";
import { AuthProvider } from "./context/auth-context";
import { CartProvider } from "./context/cart-context";
import { router } from "./routes";

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <RouterProvider router={router} />
      </CartProvider>
    </AuthProvider>
  );
}
