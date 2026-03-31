import json
from app import create_app, db
from models import Product

app = create_app()
with app.app_context():
    print("Exporting products to seed_data.json...")
    products = Product.query.all()
    data = [p.to_dict() for p in products]
    
    with open('seed_data.json', 'w') as f:
        json.dump(data, f, indent=4)
        
    print(f"Successfully exported {len(products)} products!")
