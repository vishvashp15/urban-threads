from app import create_app
from models import db, User

app = create_app()
with app.app_context():
    admin = User.query.filter_by(email="admin@gmail.com").first()
    if not admin:
        admin = User(username="admin", email="admin@gmail.com", first_name="Admin", last_name="User")
        admin.set_password("Admin@123")
        db.session.add(admin)
        db.session.commit()
        print("Admin user created successfully.")
    else:
        print("Admin user already exists. Updating password...")
        admin.set_password("Admin@123")
        db.session.commit()
        print("Password updated securely.")
