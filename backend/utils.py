from sqlalchemy import text
from models import db, Product

def initialize_products():
    """Initialize products in database if empty."""
    # Add missing gender column in existing SQLite schema
    with db.engine.connect() as conn:
        result = conn.execute(text("PRAGMA table_info(products)"))
        columns = [row[1] for row in result.fetchall()]
        if 'gender' not in columns:
            conn.execute(text("ALTER TABLE products ADD COLUMN gender TEXT NOT NULL DEFAULT 'unisex'"))
            conn.commit()

    if Product.query.first() is not None:
        return  # Products already exist
    
    products_data = [
        {
            'name': 'Running Sneakers',
            'price': 129.99,
            'category': 'shoes',
            'gender': 'boys',
            'image': 'https://images.unsplash.com/photo-1731132198530-e4b2dc51d511?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxydW5uaW5nJTIwc25lYWtlcnMlMjB3aGl0ZSUyMGJhY2tncm91bmR8ZW58MXx8fHwxNzcxODY0MTk0fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
            'description': 'Lightweight and breathable running sneakers designed for maximum comfort and performance.',
            'sizes': ['7', '8', '9', '10', '11', '12'],
            'colors': ['White', 'Black', 'Blue'],
            'stock': 100,
        },
        {
            'name': 'Leather Boots',
            'price': 199.99,
            'category': 'shoes',
            'gender': 'boys',
            'image': 'https://images.unsplash.com/photo-1769038946405-c1f89366a8de?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxsZWF0aGVyJTIwYm9vdHMlMjBmYXNoaW9ufGVufDF8fHx8MTc3MTgyODk1NXww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
            'description': 'Premium leather boots with durable construction, perfect for any season.',
            'sizes': ['7', '8', '9', '10', '11', '12'],
            'colors': ['Brown', 'Black', 'Tan'],
            'stock': 100,
        },
        {
            'name': 'Casual Sneakers',
            'price': 89.99,
            'category': 'shoes',
            'gender': 'unisex',
            'image': 'https://images.unsplash.com/photo-1771781659515-390ea975eefe?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjYXN1YWwlMjBzbmVha2VycyUyMHByb2R1Y3R8ZW58MXx8fHwxNzcxODY0MTk1fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
            'description': 'Versatile casual sneakers for everyday wear with superior comfort.',
            'sizes': ['6', '7', '8', '9', '10', '11'],
            'colors': ['White', 'Grey', 'Navy'],
            'stock': 100,
        },
        {
            'name': 'Formal Dress Shoes',
            'price': 159.99,
            'category': 'shoes',
            'gender': 'girls',
            'image': 'https://images.unsplash.com/photo-1552422554-0d5af0c79fc6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmb3JtYWwlMjBkcmVzcyUyMHNob2VzfGVufDF8fHx8MTc3MTg2NDE5NXww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
            'description': 'Classic formal dress shoes made with premium materials for special occasions.',
            'sizes': ['7', '8', '9', '10', '11', '12'],
            'colors': ['Black', 'Brown'],
            'stock': 100,
        },
        {
            'name': "Women's Heels",
            'price': 139.99,
            'category': 'shoes',
            'gender': 'girls',
            'image': 'https://images.unsplash.com/photo-1553808373-b2c5b7ddb117?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx3b21lbnMlMjBoZWVscyUyMGVsZWdhbnR8ZW58MXx8fHwxNzcxNzg3MjM5fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
            'description': 'Elegant heels perfect for formal events and special occasions.',
            'sizes': ['5', '6', '7', '8', '9', '10'],
            'colors': ['Black', 'Red', 'Nude'],
            'stock': 100,
        },
        {
            'name': 'Athletic Sports Shoes',
            'price': 149.99,
            'category': 'shoes',
            'gender': 'unisex',
            'image': 'https://images.unsplash.com/photo-1762690285055-fa80848e825b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhdGhsZXRpYyUyMHNwb3J0cyUyMHNob2VzfGVufDF8fHx8MTc3MTg2NDE5N3ww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
            'description': 'High-performance athletic shoes designed for serious athletes.',
            'sizes': ['7', '8', '9', '10', '11', '12'],
            'colors': ['White', 'Black', 'Red'],
            'stock': 100,
        },
        {
            'name': 'Classic T-Shirt',
            'price': 29.99,
            'category': 'clothes',
            'gender': 'unisex',
            'image': 'https://images.unsplash.com/photo-1602903304497-b75f04c132dd?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxibGFjayUyMHRzaGlydCUyMGNsb3RoaW5nfGVufDF8fHx8MTc3MTc0MTI5NHww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
            'description': 'Comfortable cotton t-shirt, perfect for casual everyday wear.',
            'sizes': ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
            'colors': ['Black', 'White', 'Grey', 'Navy'],
            'stock': 100,
        },
        {
            'name': 'Denim Jeans',
            'price': 79.99,
            'category': 'clothes',
            'gender': 'boys',
            'image': 'https://images.unsplash.com/photo-1602585198422-d795fa9bfd6f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxkZW5pbSUyMGplYW5zJTIwZmFzaGlvbnxlbnwxfHx8fDE3NzE4NjQxOTZ8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
            'description': 'Premium quality denim jeans with a perfect fit and timeless style.',
            'sizes': ['28', '30', '32', '34', '36', '38'],
            'colors': ['Blue', 'Black', 'Light Blue'],
            'stock': 100,
        },
        {
            'name': 'Summer Dress',
            'price': 69.99,
            'category': 'clothes',
            'gender': 'girls',
            'image': 'https://images.unsplash.com/photo-1760124146284-0720713f0311?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzdW1tZXIlMjBkcmVzcyUyMGNsb3RoaW5nfGVufDF8fHx8MTc3MTc1MjYzNHww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
            'description': 'Light and breezy summer dress, ideal for warm weather.',
            'sizes': ['XS', 'S', 'M', 'L', 'XL'],
            'colors': ['Floral', 'White', 'Pink', 'Yellow'],
            'stock': 100,
        },
        {
            'name': 'Winter Jacket',
            'price': 189.99,
            'category': 'clothes',
            'gender': 'unisex',
            'image': 'https://images.unsplash.com/photo-1740932427710-b87ab5d6d8c4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx3aW50ZXIlMjBqYWNrZXQlMjBjb2F0fGVufDF8fHx8MTc3MTgyODk1Mnww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
            'description': 'Warm and insulated winter jacket to keep you cozy in cold weather.',
            'sizes': ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
            'colors': ['Black', 'Navy', 'Grey'],
            'stock': 100,
        },
    ]
    
    for product_data in products_data:
        product = Product(**product_data)
        db.session.add(product)
    
    db.session.commit()
