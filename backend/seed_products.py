"""Run this once to seed all products into the database."""
import json
import sys
import os

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app import create_app
from models import db, Product

def seed_products():
    app = create_app()
    with app.app_context():
        if Product.query.count() > 0:
            print(f"Already have {Product.query.count()} products. Skipping seed.")
            return

        with open("seed_data.json", "r", encoding="utf-8") as f:
            products = json.load(f)

        for p in products:
            product = Product(
                name=p["name"],
                price=p["price"],
                category=p["category"],
                gender=p["gender"],
                image=p["image"],
                description=p["description"],
                sizes=p["sizes"],
                colors=p.get("colors", []),
                stock=p.get("stock", 100),
            )
            db.session.add(product)

        db.session.commit()
        print(f"✅ Seeded {len(products)} products successfully!")

if __name__ == "__main__":
    seed_products()
