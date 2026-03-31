# Urban Threads - E-commerce Frontend

Modern React + TypeScript e-commerce platform with user authentication and shopping cart functionality.

## Tech Stack

- **React 18** with TypeScript
- **Vite** - Fast build tool
- **React Router** v7 - Routing
- **Tailwind CSS** - Styling
- **Radix UI** - Component library
- **Lucide React** - Icons
- **Material UI** - Additional components

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

Create a `.env.local` file in the root directory:

```env
VITE_API_URL=http://localhost:5000
```

If backend is on different port, update accordingly.

### 3. Start Development Server

```bash
npm run dev
```

The app will be available at `http://localhost:5173`

### 4. Build for Production

```bash
npm run build
```

## Features

✅ **User Authentication**
- Sign up and login
- JWT token-based auth
- User profile management
- Password management

✅ **Product Browsing**
- Browse all products
- Filter by category (shoes, clothes)
- View product details
- Product search

✅ **Shopping Cart**
- Add/remove items
- Update quantities
- View cart totals
- Persistent cart state

✅ **Checkout**
- Customer information
- Shipping address
- Order creation
- Order tracking

## Project Structure

```
src/
├── main.tsx                 # App entry point
├── app/
│   ├── App.tsx              # Root component with providers
│   ├── routes.tsx           # Route definitions
│   ├── context/
│   │   ├── auth-context.tsx # Authentication context
│   │   └── cart-context.tsx # Shopping cart context
│   ├── components/
│   │   ├── header.tsx            # Navigation header
│   │   ├── product-card.tsx      # Product display
│   │   ├── root-layout.tsx       # Layout wrapper
│   │   ├── figma/
│   │   │   └── ImageWithFallback.tsx
│   │   └── ui/
│   │       └── [Radix UI components]
│   ├── pages/
│   │   ├── home-page.tsx
│   │   ├── products-page.tsx
│   │   ├── product-detail-page.tsx
│   │   ├── cart-page.tsx
│   │   ├── checkout-page.tsx
│   │   ├── login-page.tsx
│   │   ├── signup-page.tsx
│   │   └── profile-page.tsx
│   ├── data/
│   │   └── products.ts
│   └── styles/
│       ├── index.css
│       ├── tailwind.css
│       ├── fonts.css
│       └── theme.css
```

## Pages

### Public Pages
- **Home** (`/`) - Landing page with featured products
- **Products** (`/products`) - Product listing with filters
- **Product Detail** (`/products/:id`) - Individual product information
- **Login** (`/login`) - User login form
- **Sign Up** (`/signup`) - User registration form

### Authenticated Pages
- **Profile** (`/profile`) - User profile and settings
- **Cart** (`/cart`) - Shopping cart view
- **Checkout** (`/checkout`) - Order checkout

## Authentication

### Signup

Navigate to `/signup` and create an account with:
- Username (3-50 characters, alphanumeric + underscores/hyphens)
- Email (valid email format)
- Password (min 8 chars, 1 uppercase, 1 digit)
- First and last name (optional)

### Login

Navigate to `/login` and enter your email and password.

### Profile Management

After login, access profile at `/profile`:
- View profile information
- Update personal details (name, phone, address, etc.)
- Change password
- View account creation date

### Auto-logout

Tokens automatically expire after 24 hours. You'll be logged out and need to login again.

## Context API

### AuthContext

Provides authentication state and methods:

```typescript
const { 
  user,              // Current user object or null
  token,            // JWT token or null
  isAuthenticated,  // Boolean
  loading,          // Loading state during init
  login,            // (email, password) => Promise
  signup,           // (username, email, password, firstName?, lastName?) => Promise
  logout,           // () => void
  updateProfile,    // (updates) => Promise
  changePassword    // (current, new) => Promise
} = useAuth();
```

### CartContext

Provides shopping cart state:

```typescript
const {
  items,            // Array of cart items
  addToCart,        // (product, size, color) => void
  removeFromCart,   // (productId, size, color) => void
  updateQuantity,   // (productId, size, color, qty) => void
  clearCart,        // () => void
  getTotalItems,    // () => number
  getTotalPrice     // () => number
} = useCart();
```

## Environment Variables

Create `.env.local` in project root:

```env
# API Configuration
VITE_API_URL=http://localhost:5000

# Optional: Other configs
VITE_ENVIRONMENT=development
```

## API Integration

All API calls go through the backend at `http://localhost:5000/api/`

### Example API Calls

Authentication endpoints:
- `POST /api/auth/signup` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update profile
- `POST /api/auth/change-password` - Change password

Product endpoints:
- `GET /api/products` - Get all products
- `GET /api/products?category=shoes` - Filter by category
- `GET /api/products/<id>` - Get single product

Order endpoints:
- `POST /api/orders` - Create order
- `GET /api/orders` - Get user orders
- `GET /api/orders/<id>` - Get order details

## Styling

### Tailwind CSS
- Custom configuration in `tailwind.config.js`
- Pre-configured with theme colors
- Responsive design classes

### Color Scheme
- Primary: Zinc (grays)
- Accents: Black/White
- Custom theme in `src/styles/theme.css`

## Components

### Radix UI
Headless component library for building accessible UIs:
- Forms, buttons, inputs
- Dialogs, dropdowns, menus
- Tables, tabs, tooltips
- And more...

### Custom Components
- `Header` - Navigation with auth links
- `ProductCard` - Product display
- `RootLayout` - Page wrapper with header/footer

## Scripts

```bash
npm run dev       # Start dev server
npm run build     # Build for production
npm run preview   # Preview production build
npm run lint      # Run linter (if configured)
```

## Development Tips

1. **Hot Module Replacement (HMR)** - Changes reflect immediately in browser
2. **TypeScript** - Strict type checking for type safety
3. **React Router** - Use `<Link>` for navigation, not `<a>` tags
4. **Context API** - Access auth and cart state anywhere with hooks

## Troubleshooting

### API Connection Error
- Ensure backend is running on `http://localhost:5000`
- Check `VITE_API_URL` in `.env.local`
- Check browser console for detailed error

### Authentication Issues
- Clear browser local storage: `localStorage.clear()`
- Check network tab in DevTools
- Verify JWT token in storage

### Build Errors
- Clear `node_modules` and reinstall: `rm -rf node_modules && npm install`
- Clear `.dist` folder
- Check TypeScript errors: `npm run type-check` (if available)

## Production Deployment

1. Build the app: `npm run build`
2. Output in `dist/` folder
3. Deploy to hosting service (Vercel, Netlify, GitHub Pages, etc.)
4. Update `VITE_API_URL` to point to production backend

## Security Notes

- JWT tokens stored in localStorage
- Tokens expire after 24 hours
- Password requirements enforced
- HTTPS recommended for production
- Remove sensitive info from env files

## License

Proprietary - Urban Threads

## Support

For backend API documentation, see [backend/README.md](../backend/README.md)
