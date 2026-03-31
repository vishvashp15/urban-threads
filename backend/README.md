# Urban Threads Backend API

Flask-based REST API backend for Urban Threads, a modern e-commerce fashion platform with user authentication and MySQL database support.

## Quick Start

### 1. Create Virtual Environment

```bash
python -m venv venv
# On Windows
venv\Scripts\activate
# On macOS/Linux
source venv/bin/activate
```

### 2. Install Dependencies

```bash
pip install -r requirements.txt
```

### 3. Configure Environment

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Update `.env` with your database credentials.

### 4. Run the Server

```bash
python app.py
```

The server will start on `http://localhost:5000`

## Features

✅ **User Authentication**
- User registration with email validation
- Secure login with JWT tokens
- Password hashing with bcrypt
- Profile management

✅ **Product Management**
- Browse products by category
- Product details and filtering
- Stock management

✅ **Orders & Checkout**
- Create and track orders
- Order status management
- Customer information handling

✅ **Database Support**
- MySQL (Production recommended)
- SQLite (Development default)

## Database Configuration

### SQLite (Default)
```env
DB_ENGINE=sqlite
```

### MySQL
```env
DB_ENGINE=mysql
DB_USER=root
DB_PASSWORD=your_password
DB_HOST=localhost
DB_PORT=3306
DB_NAME=urban_threads
```

See [MYSQL_SETUP.md](../MYSQL_SETUP.md) for detailed MySQL setup instructions.

## API Endpoints

### Authentication

#### Sign Up
```bash
POST /api/auth/signup
Content-Type: application/json

{
  "username": "johndoe",
  "email": "john@example.com",
  "password": "SecurePass123",
  "first_name": "John",
  "last_name": "Doe"
}
```

#### Login
```bash
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "SecurePass123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "token": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "user": {
    "id": 1,
    "username": "johndoe",
    "email": "john@example.com",
    "first_name": "John",
    "last_name": "Doe"
  }
}
```

#### Get Profile
```bash
GET /api/auth/profile
Authorization: Bearer <token>
```

#### Update Profile
```bash
PUT /api/auth/profile
Authorization: Bearer <token>
Content-Type: application/json

{
  "first_name": "John",
  "phone": "+1234567890",
  "address": "123 Main St"
}
```

#### Change Password
```bash
POST /api/auth/change-password
Authorization: Bearer <token>
Content-Type: application/json

{
  "current_password": "OldPassword123",
  "new_password": "NewPassword123"
}
```

#### Logout
```bash
POST /api/auth/logout
Authorization: Bearer <token>
```

### Products

- `GET /api/products` - Get all products
- `GET /api/products?category=shoes` - Get products by category
- `GET /api/products/<id>` - Get product details
- `GET /api/products/category/<category>` - Get products by category
- `POST /api/products` - Create product (admin)
- `PUT /api/products/<id>` - Update product (admin)
- `DELETE /api/products/<id>` - Delete product (admin)

### Orders

- `GET /api/orders` - Get all orders
- `GET /api/orders?email=customer@example.com` - Get orders by email
- `GET /api/orders/<id>` - Get order details
- `POST /api/orders` - Create new order
- `PUT /api/orders/<id>` - Update order status

### Health Check

- `GET /api/health` - API health status

## Request Examples

### Create Order

```bash
curl -X POST http://localhost:5000/api/orders \
  -H "Content-Type: application/json" \
  -d '{
    "customer_name": "John Doe",
    "customer_email": "john@example.com",
    "customer_phone": "+1234567890",
    "shipping_address": "123 Main St",
    "shipping_city": "New York",
    "shipping_state": "NY",
    "shipping_postal_code": "10001",
    "shipping_country": "USA",
    "items": [
      {
        "product_id": 1,
        "quantity": 2,
        "size": "10",
        "color": "Black"
      }
    ]
  }'
```

### Get Products

```bash
curl http://localhost:5000/api/products
```

### Get Products by Category

```bash
curl http://localhost:5000/api/products?category=shoes
```

## Authentication

All protected endpoints require a JWT token in the `Authorization` header:

```
Authorization: Bearer <your_jwt_token>
```

Tokens expire after 24 hours (configurable in `config.py`).

## Password Policy

Passwords must meet the following requirements:
- Minimum 8 characters
- At least one uppercase letter
- At least one digit

## Project Structure

```
backend/
├── app.py                 # Flask app entry point
├── config.py              # Configuration management
├── models.py              # SQLAlchemy database models
├── auth.py                # JWT token utilities
├── utils.py               # Helper functions
├── requirements.txt       # Python dependencies
├── .env.example           # Environment variables template
├── README.md              # This file
└── routes/
    ├── __init__.py
    ├── api_bp.py          # Product and order endpoints
    └── auth_bp.py         # Authentication endpoints
```

## CORS Configuration

CORS is enabled for the following origins:
- `http://localhost:5173` (Vite dev server)
- `http://localhost:3000`
- `http://127.0.0.1:5173`

Update `config.py` to add more origins for production.

## Development

The application runs in debug mode with auto-reload enabled. Changes to Python files will automatically restart the server.

```bash
python app.py
```

## Production Deployment

For production, update configuration:

1. Set `FLASK_ENV=production` in `.env`
2. Use strong `SECRET_KEY` and `JWT_SECRET`
3. Configure production database
4. Update `CORS_ORIGINS` for your domain
5. Use a production WSGI server like Gunicorn:

```bash
pip install gunicorn
gunicorn -w 4 -b 0.0.0.0:5000 app:create_app()
```

## Security Considerations

- Passwords are hashed with bcrypt
- JWT tokens expire after 24 hours
- CORS is restricted to specific origins
- SQL injection protected via SQLAlchemy ORM
- Password policy enforced on signup/change

## Troubleshooting

### Database Connection Error
- Check if MySQL is running
- Verify credentials in `.env`
- Ensure database exists

### Import Errors
- Make sure all dependencies are installed: `pip install -r requirements.txt`
- Verify virtual environment is activated

### Token Expired
- Login again to get a new token
- Tokens expire after 24 hours

## Support

For setup help with MySQL, see [MYSQL_SETUP.md](../MYSQL_SETUP.md)
