"""Start backend - seeds products if empty, then runs Flask."""
import os
import sys
import json

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app import create_app
from models import db, Product

app = create_app()

with app.app_context():
    db.create_all()
    if Product.query.count() == 0:
        seed_file = os.path.join(os.path.dirname(__file__), "seed_data.json")
        with open(seed_file, "r", encoding="utf-8") as f:
            products = json.load(f)
        for p in products:
            db.session.add(Product(
                name=p["name"], price=p["price"], category=p["category"],
                gender=p["gender"], image=p["image"], description=p["description"],
                sizes=p["sizes"], colors=p.get("colors", []), stock=p.get("stock", 100),
            ))
        db.session.commit()
        print(f"✅ Seeded {len(products)} products.")
    else:
        print(f"✅ {Product.query.count()} products already in DB.")

if __name__ == "__main__":
    app.run(debug=True, host="0.0.0.0", port=8000)
