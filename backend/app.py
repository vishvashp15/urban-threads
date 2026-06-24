import os
from flask import Flask, jsonify, send_from_directory
from flask_cors import CORS
from config import config
from models import db
from routes import api_bp, auth_bp


def _run_schema_migrations(app):
    """Apply any missing schema columns for backward compatibility with older databases."""
    from sqlalchemy import inspect, text

    inspector = inspect(db.engine)
    tables = inspector.get_table_names()

    def add_column_if_missing(table, column, definition):
        if table in tables:
            cols = [c['name'] for c in inspector.get_columns(table)]
            if column not in cols:
                db.session.execute(text(f'ALTER TABLE {table} ADD COLUMN {column} {definition}'))
                db.session.commit()

    add_column_if_missing('orders', 'payment_method', 'VARCHAR(50)')
    add_column_if_missing('orders', 'status', "VARCHAR(50) DEFAULT 'pending'")
    add_column_if_missing('users', 'reset_token', 'VARCHAR(100)')
    add_column_if_missing('reviews', 'images', "JSON DEFAULT '[]'")
    add_column_if_missing('products', 'offer_percent', 'INTEGER DEFAULT 0')
    add_column_if_missing('products', 'offer_label', "VARCHAR(100) DEFAULT ''")
    add_column_if_missing('return_requests', 'user_read', 'BOOLEAN DEFAULT 1')


def create_app(config_name=None):
    """Application factory — creates and configures the Flask app."""
    config_name = config_name or os.environ.get('FLASK_ENV', 'development')

    app = Flask(__name__)
    app.config.from_object(config[config_name])

    db.init_app(app)
    CORS(app, origins=app.config['CORS_ORIGINS'])

    app.register_blueprint(api_bp.bp)
    app.register_blueprint(auth_bp.auth_bp)

    with app.app_context():
        db.create_all()
        _run_schema_migrations(app)
        os.makedirs(app.config.get('UPLOAD_FOLDER', 'uploads'), exist_ok=True)

    @app.errorhandler(404)
    def not_found(error):
        return jsonify({'error': 'Not found'}), 404

    @app.errorhandler(400)
    def bad_request(error):
        return jsonify({'error': 'Bad request'}), 400

    @app.errorhandler(500)
    def internal_error(error):
        return jsonify({'error': 'Internal server error'}), 500

    @app.route('/api/health', methods=['GET'])
    def health_check():
        return jsonify({'status': 'ok'}), 200

    @app.route('/api/uploads/<path:filename>')
    def serve_upload(filename):
        return send_from_directory(app.config['UPLOAD_FOLDER'], filename)

    return app


if __name__ == '__main__':
    app = create_app()
    app.run(debug=True, host='0.0.0.0', port=8000)
