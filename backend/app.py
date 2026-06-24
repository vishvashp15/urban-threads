import os
from flask import Flask, jsonify
from flask_cors import CORS
from config import config
from models import db
from routes import api_bp
from routes import auth_bp

def create_app(config_name=None):
    """Create and configure the Flask app."""
    if config_name is None:
        config_name = os.environ.get('FLASK_ENV', 'development')
    
    app = Flask(__name__)
    app.config.from_object(config[config_name])
    
    # Initialize extensions
    db.init_app(app)
    CORS(app, origins=app.config['CORS_ORIGINS'])
    
    # Register blueprints
    app.register_blueprint(api_bp.bp)
    app.register_blueprint(auth_bp.auth_bp)
    
    # Create database tables
    with app.app_context():
        db.create_all()

        # Ensure schema upgrades for existing databases (SQLite ALTER TABLE for backward compatibility)
        from sqlalchemy import inspect

        inspector = inspect(db.engine)
        from sqlalchemy import text

        if 'orders' in inspector.get_table_names():
            existing_columns = [col['name'] for col in inspector.get_columns('orders')]

            if 'payment_method' not in existing_columns:
                db.session.execute(text('ALTER TABLE orders ADD COLUMN payment_method VARCHAR(50)'))
                db.session.commit()

            if 'status' not in existing_columns:
                db.session.execute(text("ALTER TABLE orders ADD COLUMN status VARCHAR(50) DEFAULT 'pending'"))
                db.session.commit()

        # Migrate users table
        if 'users' in inspector.get_table_names():
            user_cols = [col['name'] for col in inspector.get_columns('users')]
            if 'reset_token' not in user_cols:
                db.session.execute(text('ALTER TABLE users ADD COLUMN reset_token VARCHAR(100)'))
                db.session.commit()

        # Migrate reviews table — add images column if missing
        if 'reviews' in inspector.get_table_names():
            rev_cols = [col['name'] for col in inspector.get_columns('reviews')]
            if 'images' not in rev_cols:
                db.session.execute(text("ALTER TABLE reviews ADD COLUMN images JSON DEFAULT '[]'"))
                db.session.commit()
        if 'products' in inspector.get_table_names():
            prod_cols = [col['name'] for col in inspector.get_columns('products')]
            if 'offer_percent' not in prod_cols:
                db.session.execute(text('ALTER TABLE products ADD COLUMN offer_percent INTEGER DEFAULT 0'))
                db.session.commit()
            if 'offer_label' not in prod_cols:
                db.session.execute(text("ALTER TABLE products ADD COLUMN offer_label VARCHAR(100) DEFAULT ''"))
                db.session.commit()

        # Create return_requests table if missing (for existing databases)
        db.create_all()

        # Add user_read column to return_requests if missing
        if 'return_requests' in inspector.get_table_names():
            rr_cols = [col['name'] for col in inspector.get_columns('return_requests')]
            if 'user_read' not in rr_cols:
                db.session.execute(text('ALTER TABLE return_requests ADD COLUMN user_read BOOLEAN DEFAULT 1'))
                db.session.commit()

        # NOTE: product seeding disabled to keep database empty until admin adds products
        # from utils import initialize_products
        # initialize_products()
    
    # Error handlers
    @app.errorhandler(404)
    def not_found(error):
        return jsonify({'error': 'Not found'}), 404
    
    @app.errorhandler(500)
    def internal_error(error):
        return jsonify({'error': 'Internal server error'}), 500
    
    @app.errorhandler(400)
    def bad_request(error):
        return jsonify({'error': 'Bad request'}), 400
    
    # Health check endpoint
    @app.route('/api/health', methods=['GET'])
    def health_check():
        return jsonify({'status': 'ok'}), 200

    # Ensure upload directory exists
    os.makedirs(app.config.get('UPLOAD_FOLDER', 'uploads'), exist_ok=True)
    
    @app.route('/api/uploads/<path:filename>')
    def serve_upload(filename):
        from flask import send_from_directory
        return send_from_directory(app.config['UPLOAD_FOLDER'], filename)

    return app

if __name__ == '__main__':
    app = create_app()
    app.run(debug=True, host='0.0.0.0', port=8000)
