from flask import Blueprint, request, jsonify
from models import db, Product, Order, OrderItem

bp = Blueprint('api', __name__, url_prefix='/api')

# ============ PRODUCTS ============

@bp.route('/products', methods=['GET'])
def get_products():
    """Get all products with optional filtering."""
    category = request.args.get('category')
    gender = request.args.get('gender')

    query = Product.query
    if category:
        query = query.filter_by(category=category)
    if gender:
        query = query.filter_by(gender=gender)

    products = query.all()
    return jsonify({
        'success': True,
        'count': len(products),
        'data': [product.to_dict() for product in products]
    }), 200

@bp.route('/products/<int:product_id>', methods=['GET'])
def get_product(product_id):
    """Get a single product by ID."""
    product = Product.query.get(product_id)
    
    if not product:
        return jsonify({'error': 'Product not found'}), 404
    
    return jsonify({
        'success': True,
        'data': product.to_dict()
    }), 200

@bp.route('/products/category/<category>', methods=['GET'])
def get_products_by_category(category):
    """Get products by category."""
    products = Product.query.filter_by(category=category).all()
    
    return jsonify({
        'success': True,
        'count': len(products),
        'category': category,
        'data': [product.to_dict() for product in products]
    }), 200

# ============ ORDERS / CHECKOUT ============

@bp.route('/orders', methods=['POST'])
def create_order():
    """Create a new order."""
    data = request.get_json()
    
    # Validate required fields
    required_fields = [
        'customer_name', 'customer_email', 'customer_phone',
        'shipping_address', 'shipping_city', 'shipping_state',
        'shipping_postal_code', 'shipping_country', 'items'
    ]
    
    for field in required_fields:
        if field not in data or not data[field]:
            return jsonify({'error': f'Missing required field: {field}'}), 400
    
    items = data.get('items', [])
    if not items:
        return jsonify({'error': 'Order must contain at least one item'}), 400
    
    try:
        # Create order
        total_amount = 0
        order = Order(
            customer_name=data['customer_name'],
            customer_email=data['customer_email'],
            customer_phone=data['customer_phone'],
            shipping_address=data['shipping_address'],
            shipping_city=data['shipping_city'],
            shipping_state=data['shipping_state'],
            shipping_postal_code=data['shipping_postal_code'],
            shipping_country=data['shipping_country'],
        )
        
        # Add order items
        for item in items:
            product = Product.query.get(item['product_id'])
            if not product:
                return jsonify({'error': f'Product {item["product_id"]} not found'}), 404

            quantity = item.get('quantity', 1)
            if quantity <= 0:
                return jsonify({'error': 'Invalid quantity for product ' + str(item['product_id'])}), 400

            if product.stock is None:
                return jsonify({'error': f'Product {product.id} stock not set'}), 500

            if product.stock < quantity:
                return jsonify({'error': f'Insufficient stock for product {product.id}. Available: {product.stock}, Requested: {quantity}'}), 400

            # decrement stock by ordered quantity
            product.stock -= quantity

            order_item = OrderItem(
                product_id=item['product_id'],
                quantity=quantity,
                size=item.get('size', ''),
                color=item.get('color', ''),
                price=product.price
            )

            total_amount += product.price * quantity
            order.items.append(order_item)

        order.total_amount = total_amount
        db.session.add(order)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Order created successfully',
            'data': order.to_dict()
        }), 201
    
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@bp.route('/orders/<int:order_id>', methods=['GET'])
def get_order(order_id):
    """Get order details by order ID."""
    order = Order.query.get(order_id)
    
    if not order:
        return jsonify({'error': 'Order not found'}), 404
    
    return jsonify({
        'success': True,
        'data': order.to_dict()
    }), 200

@bp.route('/orders/<int:order_id>', methods=['PUT'])
def update_order(order_id):
    """Update order status."""
    order = Order.query.get(order_id)
    
    if not order:
        return jsonify({'error': 'Order not found'}), 404
    
    data = request.get_json()
    
    if 'status' in data:
        valid_statuses = ['pending', 'confirmed', 'shipped', 'delivered']
        if data['status'] not in valid_statuses:
            return jsonify({'error': f'Invalid status. Must be one of: {", ".join(valid_statuses)}'}), 400
        order.status = data['status']
    
    try:
        db.session.commit()
        return jsonify({
            'success': True,
            'message': 'Order updated successfully',
            'data': order.to_dict()
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@bp.route('/orders', methods=['GET'])
def get_all_orders():
    """Get all orders (with optional email filter)."""
    email = request.args.get('email')
    
    query = Order.query
    if email:
        query = query.filter_by(customer_email=email)
    
    orders = query.all()
    
    return jsonify({
        'success': True,
        'count': len(orders),
        'data': [order.to_dict() for order in orders]
    }), 200

# ============ ADMIN / PRODUCTS MANAGEMENT ============

@bp.route('/products', methods=['POST'])
def create_product():
    """Create a new product (admin endpoint)."""
    from flask import current_app
    from werkzeug.utils import secure_filename
    import os
    import time

    data = request.form

    required_fields = ['name', 'price', 'category', 'gender', 'description', 'sizes']
    for field in required_fields:
        if field not in data or data[field] in [None, '']:
            return jsonify({'error': f'Missing required field: {field}'}), 400

    if 'image' not in request.files:
        return jsonify({'error': 'Missing required field: image file upload'}), 400

    image_file = request.files['image']
    if image_file.filename == '':
        return jsonify({'error': 'No selected image file'}), 400

    sizes = data['sizes']
    if isinstance(sizes, str):
        sizes = [s.strip() for s in sizes.split(',') if s.strip()]
    if not isinstance(sizes, list) or not sizes:
        return jsonify({'error': 'Sizes must be a non-empty array or comma-separated string'}), 400

    colors = data.get('colors', [])
    if isinstance(colors, str):
        colors = [c.strip() for c in colors.split(',') if c.strip()]

    try:
        price = float(data['price'])
        if price < 0:
            raise ValueError
    except (ValueError, TypeError):
        return jsonify({'error': 'Price must be a valid non-negative number'}), 400

    stock = data.get('stock', 100)
    try:
        stock = int(stock)
        if stock < 0:
            raise ValueError
    except (ValueError, TypeError):
        return jsonify({'error': 'Stock must be a valid non-negative integer'}), 400

    try:
        filename = secure_filename(image_file.filename)
        unique_filename = f"{int(time.time())}_{filename}"
        upload_path = os.path.join(current_app.config['UPLOAD_FOLDER'], unique_filename)
        image_file.save(upload_path)
        
        product = Product(
            name=str(data['name']).strip(),
            price=price,
            category=str(data['category']).strip(),
            gender=str(data['gender']).strip(),
            image=f"/api/uploads/{unique_filename}",
            description=str(data['description']).strip(),
            sizes=sizes,
            colors=colors,
            stock=stock
        )
        
        db.session.add(product)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Product created successfully',
            'data': product.to_dict()
        }), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@bp.route('/products/<int:product_id>', methods=['PUT'])
def update_product(product_id):
    """Update a product (admin endpoint)."""
    from flask import current_app
    from werkzeug.utils import secure_filename
    import os
    import time
    
    product = Product.query.get(product_id)
    
    if not product:
        return jsonify({'error': 'Product not found'}), 404
    
    # Process both potential incoming data formats: multipart/form-data or application/json
    data = request.form if request.form else request.get_json(silent=True) or {}
    
    try:
        if 'name' in data:
            product.name = data['name']
        if 'price' in data:
            product.price = float(data['price'])
        if 'category' in data:
            product.category = data['category']
        if 'gender' in data:
            product.gender = data['gender']
            
        if 'image' in request.files:
            image_file = request.files['image']
            if image_file.filename != '':
                filename = secure_filename(image_file.filename)
                unique_filename = f"{int(time.time())}_{filename}"
                upload_path = os.path.join(current_app.config['UPLOAD_FOLDER'], unique_filename)
                image_file.save(upload_path)
                product.image = f"/api/uploads/{unique_filename}"
        elif 'image' in data:
            product.image = data['image']
            
        if 'description' in data:
            product.description = data['description']
        if 'sizes' in data:
            sizes = data['sizes']
            if isinstance(sizes, str):
                sizes = [s.strip() for s in sizes.split(',') if s.strip()]
            product.sizes = sizes
        if 'colors' in data:
            colors = data['colors']
            if isinstance(colors, str):
                colors = [c.strip() for c in colors.split(',') if c.strip()]
            product.colors = colors
        if 'stock' in data:
            product.stock = int(data['stock'])
        
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Product updated successfully',
            'data': product.to_dict()
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@bp.route('/products/<int:product_id>', methods=['DELETE'])
def delete_product(product_id):
    """Delete a product (admin endpoint)."""
    product = Product.query.get(product_id)
    
    if not product:
        return jsonify({'error': 'Product not found'}), 404
    
    try:
        db.session.delete(product)
        db.session.commit()
        
        return jsonify({
            'success': True,
            'message': 'Product deleted successfully'
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500
