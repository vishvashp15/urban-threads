# Urban Threads

A full-stack e-commerce platform for fashion apparel — shoes and clothing for men and women. Built with a React + Vite frontend and a Flask REST API backend.

---

## Features

- Browse and search products by category, gender, and keyword
- Product detail pages with image gallery, size/color selection, and customer reviews
- Shopping cart with persistent localStorage state
- Secure checkout with shipping address and payment method selection
- User authentication (signup, login, JWT-based sessions)
- User profile management and password change
- Order history and order cancellation
- Return & refund request system with status notifications
- Admin dashboard — manage products, orders, users, contacts, and returns
- Contact Us form with admin inbox
- Responsive design — mobile and desktop

---

## Tech Stack

| Layer     | Technology                                      |
|-----------|-------------------------------------------------|
| Frontend  | React 18, TypeScript, Vite, Tailwind CSS v4     |
| Routing   | React Router v7                                 |
| UI        | Radix UI, Lucide React, shadcn/ui components    |
| Backend   | Python 3, Flask 3, Flask-SQLAlchemy, Flask-CORS |
| Auth      | JWT (PyJWT), bcrypt                             |
| Database  | SQLite (default) or MySQL                       |
| Uploads   | Local filesystem via Flask static serving       |

---

## Project Structure

```
urban-threads/
├── backend/                  # Flask API
│   ├── routes/
│   │   ├── api_bp.py         # Products, orders, reviews, returns, contacts
│   │   └── auth_bp.py        # Signup, login, profile, password management
│   ├── instance/             # SQLite database (git-ignored)
│   ├── uploads/              # Uploaded product images (git-ignored)
│   ├── app.py                # Application factory
│   ├── auth.py               # JWT helpers and token_required decorator
│   ├── config.py             # Environment-based configuration
│   ├── models.py             # SQLAlchemy models
│   ├── seed_admin.py         # Creates/resets the admin account
│   ├── seed_data.json        # Product seed data
│   ├── start.py              # Seeds products then starts the server
│   ├── export_data.py        # Export products to seed_data.json
│   ├── import_data.py        # Import products from seed_data.json
│   └── requirements.txt
├── src/                      # React frontend
│   ├── app/
│   │   ├── components/       # Header, ProductCard, LoginModal, RootLayout
│   │   ├── context/          # AuthContext, CartContext
│   │   ├── pages/            # One file per route/page
│   │   ├── App.tsx
│   │   ├── currency.ts       # Price formatting utility
│   │   └── routes.tsx        # React Router configuration
│   ├── styles/               # Global CSS, Tailwind, theme tokens
│   └── main.tsx
├── public/                   # Static assets
├── index.html
├── vite.config.ts
├── package.json
└── .env.example              # Frontend environment template
```

---

## Installation

### Prerequisites

- Node.js 18+
- Python 3.10+
- pip

### 1. Clone the repository

```bash
git clone https://github.com/vishvashp15/urban-threads.git
cd urban-threads
```

### 2. Backend setup

```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate
# macOS / Linux
source venv/bin/activate

pip install -r requirements.txt
```

Copy and configure the backend environment file:

```bash
cp .env.example .env
# Edit .env with your database credentials and secret keys
```

### 3. Frontend setup

```bash
# From project root
npm install
cp .env.example .env
# Edit .env if your backend runs on a different port
```

---

## Environment Variables

### Backend — `backend/.env`

| Variable      | Default             | Description                          |
|---------------|---------------------|--------------------------------------|
| `FLASK_ENV`   | `development`       | `development` or `production`        |
| `DB_ENGINE`   | `sqlite`            | `sqlite` or `mysql`                  |
| `DB_USER`     | `root`              | MySQL username                       |
| `DB_PASSWORD` | —                   | MySQL password                       |
| `DB_HOST`     | `localhost`         | MySQL host                           |
| `DB_PORT`     | `3306`              | MySQL port                           |
| `DB_NAME`     | `urban_threads`     | MySQL database name                  |
| `SECRET_KEY`  | —                   | Flask secret key (**change this**)   |
| `JWT_SECRET`  | —                   | JWT signing secret (**change this**) |

### Frontend — `.env`

| Variable       | Default                  | Description        |
|----------------|--------------------------|--------------------|
| `VITE_API_URL` | `http://127.0.0.1:8000`  | Backend API origin |

---

## Running the Application

### Start the backend

```bash
cd backend

# Seeds products automatically if the database is empty, then starts Flask
python start.py
```

The API will be available at `http://127.0.0.1:8000`.

### Create the admin account

```bash
cd backend
python seed_admin.py
```

Admin credentials:
- Email: `admin@gmail.com`
- Password: `UrbanThreads@2025#Admin`

### Start the frontend

```bash
# From project root
npm run dev
```

The app will be available at `http://localhost:5173`.

---

## API Documentation

All endpoints are prefixed with `/api`.

### Auth — `/api/auth`

| Method | Endpoint            | Description                    | Auth required |
|--------|---------------------|--------------------------------|---------------|
| POST   | `/signup`           | Register a new user            | No            |
| POST   | `/login`            | Login and receive JWT token    | No            |
| GET    | `/profile`          | Get current user profile       | Yes           |
| PUT    | `/profile`          | Update profile fields          | Yes           |
| POST   | `/change-password`  | Change password                | Yes           |
| POST   | `/logout`           | Logout (client-side token removal) | Yes       |
| POST   | `/forgot-password`  | Request password reset token   | No            |
| POST   | `/reset-password`   | Reset password using token     | No            |

### Products — `/api/products`

| Method | Endpoint                          | Description                  |
|--------|-----------------------------------|------------------------------|
| GET    | `/products`                       | List all products (filterable by `?category=` and `?gender=`) |
| GET    | `/products/:id`                   | Get a single product         |
| GET    | `/products/category/:category`    | Filter by category           |
| POST   | `/products`                       | Create product (admin)       |
| PUT    | `/products/:id`                   | Update product (admin)       |
| DELETE | `/products/:id`                   | Delete product (admin)       |

### Orders — `/api/orders`

| Method | Endpoint                  | Description                  |
|--------|---------------------------|------------------------------|
| GET    | `/orders`                 | List orders (`?email=` filter) |
| GET    | `/orders/:id`             | Get single order             |
| POST   | `/orders`                 | Place a new order            |
| PUT    | `/orders/:id`             | Update order status (admin)  |
| POST   | `/orders/:id/cancel`      | Cancel order and restock     |

### Reviews — `/api/products/:id/reviews`

| Method | Endpoint                        | Description         |
|--------|---------------------------------|---------------------|
| GET    | `/products/:id/reviews`         | Get product reviews |
| POST   | `/products/:id/reviews`         | Add a review        |
| PUT    | `/reviews/:id/helpful`          | Mark review helpful |
| DELETE | `/reviews/:id`                  | Delete review       |

### Returns — `/api/returns`

| Method | Endpoint                    | Description                      |
|--------|-----------------------------|----------------------------------|
| POST   | `/returns`                  | Submit a return request          |
| GET    | `/returns`                  | List returns (`?email=` filter)  |
| PUT    | `/returns/:id`              | Update return status (admin)     |
| PUT    | `/returns/:id/read`         | Mark return notification as read |

### Other

| Method | Endpoint              | Description                    |
|--------|-----------------------|--------------------------------|
| GET    | `/health`             | Health check                   |
| GET    | `/notifications`      | Admin notification counts      |
| GET    | `/users`              | List all users (admin)         |
| POST   | `/contact`            | Submit contact message         |
| GET    | `/contact`            | List contact messages (admin)  |
| PUT    | `/contact/:id/read`   | Mark message as read (admin)   |
| DELETE | `/contact/:id`        | Delete contact message (admin) |

---

## Deployment

### Backend

1. Set `FLASK_ENV=production` in your `.env`
2. Set strong, unique values for `SECRET_KEY` and `JWT_SECRET`
3. Use a production WSGI server:

```bash
pip install gunicorn
gunicorn -w 4 -b 0.0.0.0:8000 "app:create_app()"
```

4. Serve uploaded images via a CDN or object storage (e.g. AWS S3) in production

### Frontend

```bash
npm run build
# Serve the dist/ folder with any static host (Vercel, Netlify, Nginx, etc.)
```

Set `VITE_API_URL` to your production backend URL before building.

---

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit your changes: `git commit -m "feat: add your feature"`
4. Push to the branch: `git push origin feature/your-feature`
5. Open a pull request

Please follow the existing code style and keep commits focused.

---

## License

This project is licensed under the MIT License.
