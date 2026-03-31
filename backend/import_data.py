import json
from app import create_app, db
from models import Product

app = create_app()
with app.app_context():
    print("Importing products from seed_data.json...")
    try:
        with open('seed_data.json', 'r') as f:
            data = json.load(f)
            
        for p_data in data:
            # Check if it already exists by name
            existing = Product.query.filter_by(name=p_data['name']).first()
            if not existing:
                new_product = Product(
                    name=p_data['name'],
                    price=p_data['price'],
                    category=p_data['category'],
                    gender=p_data.get('gender', 'mens'),
                    image=p_data['image'],
                    description=p_data['description'],
                    sizes=p_data['sizes'],
                    colors=p_data['colors'],
                    stock=p_data.get('stock', 100)
                )
                db.session.add(new_product)
        
        db.session.commit()
        print("Successfully synchronized all products to your database!")
    except FileNotFoundError:
        print("No seed_data.json found. Nothing to import.")
    except Exception as e:
        print(f"An error occurred: {e}")
