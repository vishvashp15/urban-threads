# MySQL Setup Guide for Urban Threads

## Prerequisites

1. **MySQL Server** installed and running
   - Windows: Download from [MySQL Official Site](https://dev.mysql.com/downloads/mysql/)
   - Mac: `brew install mysql`
   - Linux: `apt-get install mysql-server`

2. **Python 3.8+** installed

## MySQL Setup Steps

### 1. Start MySQL Server

**Windows:**
```bash
# Open Command Prompt as Administrator
net start MySQL80
```

**Mac:**
```bash
brew services start mysql
```

**Linux:**
```bash
sudo systemctl start mysql
```

### 2. Create Database and User

Connect to MySQL:
```bash
mysql -u root -p
```

Then run these SQL commands:

```sql
-- Create database
CREATE DATABASE IF NOT EXISTS urban_threads;

-- Create user (adjust password as needed)
CREATE USER IF NOT EXISTS 'urban_user'@'localhost' IDENTIFIED BY 'urban_password123';

-- Grant all privileges
GRANT ALL PRIVILEGES ON urban_threads.* TO 'urban_user'@'localhost';
FLUSH PRIVILEGES;

-- Exit
EXIT;
```

### 3. Configure Backend Environment

Copy the `.env.example` file to `.env`:

```bash
cd backend
cp .env.example .env  # On Windows: copy .env.example .env
```

Edit `.env` and set MySQL credentials:

```env
FLASK_ENV=development
FLASK_APP=app.py

# Database Configuration
DB_ENGINE=mysql
DB_USER=urban_user
DB_PASSWORD=urban_password123
DB_HOST=localhost
DB_PORT=3306
DB_NAME=urban_threads

# Security
SECRET_KEY=your-secret-key-here-change-in-production
JWT_SECRET=your-jwt-secret-key-here-change-in-production
```

### 4. Install Python Dependencies

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate

# On Mac/Linux:
source venv/bin/activate

# Install packages
pip install -r requirements.txt
```

### 5. Run the Application

```bash
python app.py
```

The Flask backend will:
1. Create all necessary tables in the MySQL database
2. Seed initial product data
3. Start the server on `http://localhost:5000`

## Verification

### Check MySQL Connection

```bash
mysql -u urban_user -p urban_threads -e "SELECT '✓ Connected to urban_threads database' as status;"
```

### Check API Health

```bash
curl http://localhost:5000/api/health
```

Expected response:
```json
{"status": "ok"}
```

## Database Schema

The application automatically creates the following tables:

### Users Table
- `id` - Primary key
- `username` - Unique username
- `email` - Unique email
- `password_hash` - Bcrypt hashed password
- `first_name`, `last_name` - User name
- `phone`, `address`, `city`, `state`, `postal_code`, `country` - Contact info
- `is_active` - Account status
- `created_at`, `updated_at` - Timestamps

### Products Table
- `id` - Primary key
- `name`, `price`, `category` - Product details
- `image`, `description` - Content
- `sizes`, `colors` - JSON arrays of options
- `stock` - Inventory count
- `created_at`, `updated_at` - Timestamps

### Orders Table
- `id` - Primary key
- `user_id` - Foreign key (nullable for guest orders)
- `customer_name`, `customer_email`, `customer_phone` - Contact info
- `shipping_address`, `shipping_city`, `shipping_state`, `shipping_postal_code`, `shipping_country` - Shipping address
- `total_amount` - Order total
- `status` - pending, confirmed, shipped, delivered
- `created_at`, `updated_at` - Timestamps

### OrderItems Table
- `id` - Primary key
- `order_id` - Foreign key to Orders
- `product_id` - Foreign key to Products
- `quantity`, `size`, `color` - Item details
- `price` - Price at time of order
- `created_at` - Timestamp

## Switching between SQLite and MySQL

### Use SQLite (default):
```env
DB_ENGINE=sqlite
```

### Use MySQL:
```env
DB_ENGINE=mysql
DB_USER=urban_user
DB_PASSWORD=urban_password123
DB_HOST=localhost
DB_PORT=3306
DB_NAME=urban_threads
```

## Troubleshooting

### Connection Refused
- Check if MySQL is running: `mysql ping` (on Windows)
- Verify credentials in `.env`
- Ensure MySQL is listening on port 3306

### Database Already Exists
Run this to reset:
```sql
DROP DATABASE urban_threads;
CREATE DATABASE urban_threads;
```

### Permission Error
```sql
GRANT ALL PRIVILEGES ON urban_threads.* TO 'urban_user'@'localhost';
FLUSH PRIVILEGES;
```

### PyMySQL Installation Issues

If you encounter installation issues with PyMySQL on Windows, ensure Visual C++ build tools are installed. As an alternative, you can use `mysqlconnector`:

```bash
pip install mysql-connector-python
```

Then update connection string in `config.py`:
```python
SQLALCHEMY_DATABASE_URI = f'mysql+mysqlconnector://{db_user}:{db_password}@{db_host}:{db_port}/{db_name}'
```

## API Authentication Endpoints

### Sign Up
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

### Login
```bash
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "SecurePass123"
}
```

### Get Profile (Authenticated)
```bash
GET /api/auth/profile
Authorization: Bearer <token>
```

### Update Profile (Authenticated)
```bash
PUT /api/auth/profile
Authorization: Bearer <token>
Content-Type: application/json

{
  "first_name": "John",
  "phone": "+1234567890",
  "address": "123 Main St",
  "city": "New York",
  "state": "NY"
}
```

### Change Password (Authenticated)
```bash
POST /api/auth/change-password
Authorization: Bearer <token>
Content-Type: application/json

{
  "current_password": "SecurePass123",
  "new_password": "NewSecurePass123"
}
```
