import sqlite3
from pathlib import Path

# Path to database
db_path = Path(__file__).parent / 'instance' / 'ecommerce.db'

try:
    conn = sqlite3.connect(str(db_path))
    cursor = conn.cursor()
    
    print("=" * 60)
    print("DATABASE CONTENTS")
    print("=" * 60)
    
    # Check users
    print("\n[USERS]")
    cursor.execute('SELECT id, username, email FROM users;')
    users = cursor.fetchall()
    if users:
        for row in users:
            print(f"  ID: {row[0]}, Username: {row[1]}, Email: {row[2]}")
    else:
        print("  (No users yet)")
    
    # Check products
    print("\n[PRODUCTS]")
    cursor.execute('SELECT id, name, price, stock FROM products;')
    products = cursor.fetchall()
    if products:
        for row in products:
            print(f"  ID: {row[0]}, Name: {row[1]}, Price: ₹{row[2]}, Stock: {row[3]}")
    else:
        print("  (No products yet)")
    
    # Check orders
    print("\n[ORDERS]")
    cursor.execute('SELECT id, total_amount, status FROM orders;')
    orders = cursor.fetchall()
    if orders:
        for row in orders:
            print(f"  ID: {row[0]}, Total: ₹{row[1]}, Status: {row[2]}")
    else:
        print("  (No orders yet)")
    
    # Seed requested products (white sneakers, black jeans, light sky jeans, loafers)
    seed_products = [
        {
            'name': 'White Sneakers',
            'price': 129.99,
            'category': 'shoes',
            'gender': 'unisex',
            'image': 'https://images.unsplash.com/photo-1595950658711-8b9e2f05a1dc?auto=format&fit=crop&w=1080&q=80',
            'description': 'Stylish white sneakers for everyday comfort.',
            'sizes': '["7","8","9","10","11","12"]',
            'colors': '["White","Grey","Black"]',
            'stock': 50
        },
        {
            'name': 'Black Jeans',
            'price': 79.99,
            'category': 'clothes',
            'gender': 'boys',
            'image': 'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=1080&q=80',
            'description': 'Classic black jeans with a modern slim fit.',
            'sizes': '["28","30","32","34","36","38"]',
            'colors': '["Black"]',
            'stock': 40
        },
        {
            'name': 'Light Sky Jeans',
            'price': 84.99,
            'category': 'clothes',
            'gender': 'girls',
            'image': 'https://images.unsplash.com/photo-1512408368171-d661f327357b?auto=format&fit=crop&w=1080&q=80',
            'description': 'Light sky-blue jeans perfect for spring looks.',
            'sizes': '["28","30","32","34","36","38"]',
            'colors': '["Light Blue"]',
            'stock': 30
        },
        {
            'name': 'Loafers',
            'price': 109.99,
            'category': 'shoes',
            'gender': 'boys',
            'image': 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1080&q=80',
            'description': 'Comfortable leather loafers for smart-casual wear.',
            'sizes': '["7","8","9","10","11","12"]',
            'colors': '["Brown","Black"]',
            'stock': 45
        }
    ]

    cursor.execute('SELECT name FROM products')
    existing = {row[0] for row in cursor.fetchall()}

    for prod in seed_products:
        if prod['name'] in existing:
            print(f"Seed skip existing product: {prod['name']}")
            continue
        cursor.execute(
            '''INSERT INTO products (name, price, category, image, description, sizes, colors, stock)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?)''',
            (prod['name'], prod['price'], prod['category'], prod['image'], prod['description'], prod['sizes'], prod['colors'], prod['stock'])
        )
        print(f"Seed inserted product: {prod['name']}")

    # Check order items
    print("\n[ORDER ITEMS]")
    cursor.execute('SELECT id, order_id, product_id, quantity FROM order_items;')
    items = cursor.fetchall()
    if items:
        for row in items:
            print(f"  ID: {row[0]}, Order: {row[1]}, Product: {row[2]}, Qty: {row[3]}")
    else:
        print("  (No order items yet)")
    
    print("\n" + "=" * 60)
    
    conn.close()
    
except Exception as e:
    print(f"Error: {e}")
