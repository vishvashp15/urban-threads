# Urban Threads - Complete Setup & Feature Guide

## 📋 Overview

Urban Threads is a full-stack e-commerce application for fashion/apparel with user authentication, product browsing, shopping cart, and checkout functionality.

**Stack:**
- Frontend: React 18 + TypeScript + Vite
- Backend: Flask + SQLAlchemy
- Database: MySQL (with SQLite fallback for development)
- Authentication: JWT tokens + bcrypt

---

## 🚀 Quick Setup

### Backend Setup

```bash
# 1. Navigate to backend
cd backend

# 2. Create virtual environment
python -m venv venv

# On Windows
venv\Scripts\activate

# On macOS/Linux
source venv/bin/activate

# 3. Install dependencies
pip install -r requirements.txt

# 4. Configure database
# Copy and edit .env file
cp .env.example .env

# For SQLite (default, no extra setup needed):
DB_ENGINE=sqlite

# For MySQL (requires database setup):
DB_ENGINE=mysql
DB_USER=urban_user
DB_PASSWORD=urban_password123
DB_HOST=localhost
DB_PORT=3306
DB_NAME=urban_threads

# 5. Run the server
python app.py
```

Backend will be available at: `http://localhost:5000`

### Frontend Setup

```bash
# 1. Install dependencies
npm install

# 2. Configure API URL
cp .env.local.example .env.local

# Edit .env.local if backend is on different port
VITE_API_URL=http://localhost:5000

# 3. Start dev server
npm run dev
```

Frontend will be available at: `http://localhost:5173`

---

## 🔐 Authentication Features

### Available Pages

1. **Sign Up** (`/signup`)
   - Username (3-50 chars, alphanumeric + underscore/hyphen)
   - Email (unique, valid format)
   - Password (8+ chars, 1 uppercase, 1 digit)
   - Optional: First name, Last name

2. **Login** (`/login`)
   - Email and password authentication
   - JWT token generation
   - Auto-redirect to homepage on success

3. **Profile** (`/profile`)
   - View user information
   - Update profile details (name, phone, address, etc.)
   - Change password
   - Logout

### Authentication Flow

```
Signup → Email confirmation → Login → JWT token → Dashboard
                                ↓
                        Profile management
                        Cart operations
                        Checkout
```

### JWT Token

- Generated on successful login/signup
- Stored in browser localStorage
- Expires after 24 hours
- Automatically sent with protected requests
- Format: `Authorization: Bearer <token>`

---

## 🛍️ Product & Shopping Features

### Product Pages

1. **Home Page** (`/`)
   - Featured products showcase
   - Quick navigation to categories

2. **Products Page** (`/products`)
   - Browse all products
   - Filter by category (shoes/clothes)
   - Product cards with:
     - Image
     - Price
     - Name
     - Quick "Add to Cart" action

3. **Product Detail** (`/products/:id`)
   - Full product information
   - Description
   - Available sizes and colors
   - Add to cart with size/color selection

### Shopping Cart Features

- **Cart Page** (`/cart`)
  - View all items
  - Adjust quantities
  - Remove items
  - Calculate totals
  - Proceed to checkout
  - Cart persists across sessions

- **Checkout** (`/checkout`)
  - Customer information form
  - Shipping address fields
  - Order summary
  - Order creation
  - Order confirmation

---

## 📊 Database Schema

### Users Table
```
users
├── id (PK)
├── username (unique)
├── email (unique)
├── password_hash
├── first_name
├── last_name
├── phone
├── address
├── city
├── state
├── postal_code
├── country
├── is_active
├── created_at
└── updated_at
```

### Products Table
```
products
├── id (PK)
├── name
├── price
├── category (shoes/clothes)
├── image
├── description
├── sizes (JSON array)
├── colors (JSON array)
├── stock
├── created_at
└── updated_at
```

### Orders Table
```
orders
├── id (PK)
├── user_id (FK, nullable)
├── customer_name
├── customer_email
├── customer_phone
├── shipping_address
├── shipping_city
├── shipping_state
├── shipping_postal_code
├── shipping_country
├── total_amount
├── status (pending/confirmed/shipped/delivered)
├── created_at
└── updated_at
```

### OrderItems Table (Line Items)
```
order_items
├── id (PK)
├── order_id (FK)
├── product_id (FK)
├── quantity
├── size
├── color
├── price (at time of order)
└── created_at
```

---

## 🔗 API Endpoints

### Authentication `/api/auth/`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /signup | No | Register new user |
| POST | /login | No | Login user |
| GET | /profile | Yes | Get user profile |
| PUT | /profile | Yes | Update profile |
| POST | /change-password | Yes | Change password |
| POST | /logout | Yes | Logout user |

### Products `/api/products/`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | / | Get all products |
| GET | /?category=shoes | Filter by category |
| GET | /:id | Get single product |
| GET | /category/:category | Products by category |
| POST | / | Create product (admin) |
| PUT | /:id | Update product (admin) |
| DELETE | /:id | Delete product (admin) |

### Orders `/api/orders/`

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | / | Create order |
| GET | / | Get all orders |
| GET | ?email=... | Filter by email |
| GET | /:id | Get single order |
| PUT | /:id | Update order status |

### Health `/api/health`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/health | API health check |

---

## 🗄️ MySQL Setup (Optional)

For production, use MySQL instead of SQLite:

### Prerequisites
- MySQL Server installed and running
- Database credentials ready

### Setup Steps

```bash
# 1. Create database and user
mysql -u root -p
```

```sql
CREATE DATABASE IF NOT EXISTS urban_threads;
CREATE USER 'urban_user'@'localhost' IDENTIFIED BY 'urban_password123';
GRANT ALL PRIVILEGES ON urban_threads.* TO 'urban_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

### Configure Backend

Edit `backend/.env`:
```env
DB_ENGINE=mysql
DB_USER=urban_user
DB_PASSWORD=urban_password123
DB_HOST=localhost
DB_PORT=3306
DB_NAME=urban_threads
```

See [MYSQL_SETUP.md](MYSQL_SETUP.md) for detailed instructions.

---

## 🔒 Security Features

✅ Password Hashing
- bcrypt with salt rounds
- Never stored in plain text
- Verified on login

✅ JWT Authentication
- Claims-based tokens
- 24-hour expiration
- Signed with secret key

✅ Password Policy
- Minimum 8 characters
- At least 1 uppercase letter
- At least 1 digit
- Email validation

✅ SQL Injection Protection
- SQLAlchemy ORM
- Parameterized queries
- Input validation

✅ CORS Protection
- Restricted origins
- Configurable per environment

---

## 📁 Project Structure

```
project/
├── frontend (React/TypeScript)
│   ├── src/
│   │   ├── app/
│   │   │   ├── components/    # Reusable components
│   │   │   ├── pages/         # Page components
│   │   │   ├── context/       # Auth & Cart contexts
│   │   │   ├── data/          # Static data
│   │   │   └── styles/        # CSS files
│   │   └── main.tsx           # Entry point
│   ├── package.json
│   ├── vite.config.ts
│   └── tsconfig.json
│
├── backend (Flask/Python)
│   ├── routes/
│   │   ├── api_bp.py          # Product & order routes
│   │   └── auth_bp.py         # Auth routes
│   ├── app.py                 # Flask app
│   ├── config.py              # Configuration
│   ├── models.py              # Database models
│   ├── auth.py                # JWT utilities
│   ├── utils.py               # Helpers
│   ├── requirements.txt       # Dependencies
│   └── .env.example           # Env template
│
├── MYSQL_SETUP.md             # MySQL setup guide
├── .env.local.example         # Frontend env template
└── README.md                  # Project info
```

---

## 🧪 Testing the Application

### Test Signup
```bash
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "TestPass123",
    "first_name": "Test",
    "last_name": "User"
  }'
```

### Test Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "TestPass123"
  }'
```

### Get Products
```bash
curl http://localhost:5000/api/products
```

### Get Profile (with token)
```bash
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:5000/api/auth/profile
```

---

## 🐛 Troubleshooting

### Backend won't start
- Check Python version (3.8+)
- Verify virtual environment activated
- Run: `pip install -r requirements.txt`

### API connection error
- Ensure backend running on port 5000
- Check `.env.local` `VITE_API_URL`
- Check browser network tab

### Database errors
- For SQLite: Delete `ecommerce.db` and restart
- For MySQL: Verify credentials and connection
- See MYSQL_SETUP.md for detailed MySQL help

### Authentication not working
- Clear localStorage: `localStorage.clear()`
- Check token in DevTools Storage tab
- Verify API endpoints accessible

### Build errors
- Clear `node_modules`: `rm -rf node_modules && npm install`
- Check Node.js version (14+)
- Run: `npm run build` to troubleshoot

---

## 📚 Additional Resources

- [Frontend README](./src/FRONTEND_README.md) - Frontend configuration
- [Backend README](./backend/README.md) - Backend configuration
- [MySQL Setup](./MYSQL_SETUP.md) - MySQL database setup
- [React Documentation](https://react.dev)
- [Flask Documentation](https://flask.palletsprojects.com)
- [SQLAlchemy Documentation](https://docs.sqlalchemy.org)

---

## 📝 Key Files

### Frontend
- `src/app/App.tsx` - Root component with providers
- `src/app/routes.tsx` - Route definitions
- `src/app/context/auth-context.tsx` - Auth state management
- `src/app/context/cart-context.tsx` - Cart state management
- `src/app/pages/login-page.tsx` - Login form
- `src/app/pages/signup-page.tsx` - Signup form
- `src/app/pages/profile-page.tsx` - User profile

### Backend
- `app.py` - Flask application
- `config.py` - Configuration management
- `models.py` - Database models
- `auth.py` - JWT utilities & decorators
- `routes/auth_bp.py` - Authentication endpoints
- `routes/api_bp.py` - Product & order endpoints

---

## ✨ What's Included

✅ User authentication (signup, login, profile)
✅ Password management (change password)
✅ Product browsing & filtering
✅ Shopping cart functionality
✅ Checkout & order creation
✅ MySQL database support
✅ JWT token authentication
✅ Bcrypt password hashing
✅ CORS protection
✅ Responsive UI design
✅ TypeScript type safety
✅ Error handling & validation

---

## 🎯 Next Steps

1. **Setup Backend**
   - Configure database (SQLite or MySQL)
   - Install dependencies
   - Start Flask server

2. **Setup Frontend**
   - Install npm dependencies
   - Configure API URL
   - Start dev server

3. **Test Features**
   - Create user account
   - Browse products
   - Add to cart
   - Proceed with checkout

4. **Customize**
   - Update branding/styling
   - Add more products
   - Configure payment gateway
   - Deploy to production

---

**Happy shopping! 🎉**
