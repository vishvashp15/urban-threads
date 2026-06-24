from app import create_app
from models import db, User

app = create_app()
with app.app_context():
    admin = User.query.filter_by(email="admin@gmail.com").first()
    if not admin:
        admin = User(username="admin", email="admin@gmail.com", first_name="Admin", last_name="User")
        admin.set_password("UrbanThreads@2025#Admin")
        db.session.add(admin)
        db.session.commit()
        print("✅ Admin created.")
    else:
        admin.set_password("UrbanThreads@2025#Admin")
        db.session.commit()
        print("✅ Admin password updated.")

    print("\n=============================")
    print("  ADMIN LOGIN CREDENTIALS")
    print("=============================")
    print("  Email   : admin@gmail.com")
    print("  Password: UrbanThreads@2025#Admin")
    print("=============================\n")
