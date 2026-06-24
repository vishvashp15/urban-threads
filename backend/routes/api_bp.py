from flask import Blueprint, request, jsonify
from models import db, Product, Order, OrderItem, ContactMessage, ReturnRequest, Review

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
            payment_method=data.get('payment_method', 'N/A')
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
        valid_statuses = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled']
        if data['status'] not in valid_statuses:
            return jsonify({'error': f'Invalid status. Must be one of: {", ".join(valid_statuses)}'}), 400
        if order.status in ['shipped', 'delivered'] and data['status'] == 'cancelled':
            return jsonify({'error': 'Cannot cancel an order that has already been shipped or delivered'}), 400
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

@bp.route('/orders/<int:order_id>/cancel', methods=['POST'])
def cancel_order(order_id):
    """Cancel an order and restock items (if eligible)."""
    order = Order.query.get(order_id)

    if not order:
        return jsonify({'error': 'Order not found'}), 404

    if order.status in ['cancelled', 'shipped', 'delivered']:
        return jsonify({'error': f'Cannot cancel order with status "{order.status}"'}), 400

    try:
        # Restock products for cancelled orders
        for item in order.items:
            product = Product.query.get(item.product_id)
            if product is not None and isinstance(product.stock, int):
                product.stock += item.quantity

        order.status = 'cancelled'
        db.session.commit()

        return jsonify({
            'success': True,
            'message': 'Order cancelled successfully',
            'data': order.to_dict()
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@bp.route('/users', methods=['GET'])
def get_all_users():
    """Get all users (admin endpoint)."""
    from models import User
    users = User.query.order_by(User.created_at.desc()).all()
    return jsonify({
        'success': True,
        'count': len(users),
        'data': [u.to_dict(include_email=True) for u in users]
    }), 200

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

# ============ REVIEWS ============

@bp.route('/products/<int:product_id>/reviews', methods=['GET'])
def get_reviews(product_id):
    reviews = Review.query.filter_by(product_id=product_id).order_by(Review.created_at.desc()).all()
    total = len(reviews)
    avg = round(sum(r.rating for r in reviews) / total, 1) if total else 0
    dist = {str(i): sum(1 for r in reviews if r.rating == i) for i in range(1, 6)}
    return jsonify({
        'success': True,
        'data': [r.to_dict() for r in reviews],
        'summary': {'total': total, 'average': avg, 'distribution': dist}
    }), 200

@bp.route('/products/<int:product_id>/reviews', methods=['POST'])
def add_review(product_id):
    product = Product.query.get(product_id)
    if not product:
        return jsonify({'error': 'Product not found'}), 404

    # Support both JSON and multipart/form-data
    if request.content_type and 'multipart' in request.content_type:
        data = request.form
        username = data.get('username', '').strip()
        rating   = data.get('rating')
        title    = data.get('title', '').strip()
        body     = data.get('body', '').strip()
        user_id  = data.get('user_id')
        verified = data.get('verified_purchase', 'false') == 'true'
    else:
        data = request.get_json() or {}
        username = str(data.get('username', '')).strip()
        rating   = data.get('rating')
        title    = str(data.get('title', '')).strip()
        body     = str(data.get('body', '')).strip()
        user_id  = data.get('user_id')
        verified = bool(data.get('verified_purchase', False))

    if not username: return jsonify({'error': 'Missing field: username'}), 400
    if not rating:   return jsonify({'error': 'Missing field: rating'}), 400
    if not title:    return jsonify({'error': 'Missing field: title'}), 400
    if not body:     return jsonify({'error': 'Missing field: body'}), 400

    rating = int(rating)
    if not 1 <= rating <= 5:
        return jsonify({'error': 'Rating must be 1-5'}), 400

    # Handle image uploads
    from flask import current_app
    from werkzeug.utils import secure_filename
    import os, time
    image_urls = []
    files = request.files.getlist('images')
    for f in files[:5]:  # max 5 images
        if f and f.filename:
            fname = secure_filename(f.filename)
            unique = f"{int(time.time() * 1000)}_{fname}"
            path = os.path.join(current_app.config['UPLOAD_FOLDER'], unique)
            f.save(path)
            image_urls.append(f"/api/uploads/{unique}")

    try:
        review = Review(
            product_id=product_id,
            user_id=int(user_id) if user_id else None,
            username=username,
            rating=rating,
            title=title,
            body=body,
            verified_purchase=verified,
            images=image_urls,
        )
        db.session.add(review)
        db.session.commit()
        return jsonify({'success': True, 'data': review.to_dict()}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@bp.route('/reviews/<int:review_id>/helpful', methods=['PUT'])
def mark_helpful(review_id):
    review = Review.query.get(review_id)
    if not review:
        return jsonify({'error': 'Not found'}), 404
    review.helpful_count += 1
    db.session.commit()
    return jsonify({'success': True, 'helpful_count': review.helpful_count}), 200

@bp.route('/reviews/<int:review_id>', methods=['DELETE'])
def delete_review(review_id):
    review = Review.query.get(review_id)
    if not review:
        return jsonify({'error': 'Not found'}), 404
    db.session.delete(review)
    db.session.commit()
    return jsonify({'success': True}), 200

# ============ CONTACT US ============

@bp.route('/contact', methods=['POST'])
def submit_contact():
    data = request.get_json()
    required = ['name', 'email', 'subject', 'message']
    for field in required:
        if not data.get(field):
            return jsonify({'error': f'Missing field: {field}'}), 400
    try:
        msg = ContactMessage(
            name=data['name'].strip(),
            email=data['email'].strip().lower(),
            subject=data['subject'].strip(),
            message=data['message'].strip(),
        )
        db.session.add(msg)
        db.session.commit()
        return jsonify({'success': True, 'message': 'Message sent successfully'}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@bp.route('/contact', methods=['GET'])
def get_contacts():
    msgs = ContactMessage.query.order_by(ContactMessage.created_at.desc()).all()
    return jsonify({'success': True, 'data': [m.to_dict() for m in msgs]}), 200

@bp.route('/contact/<int:msg_id>/read', methods=['PUT'])
def mark_contact_read(msg_id):
    msg = ContactMessage.query.get(msg_id)
    if not msg:
        return jsonify({'error': 'Not found'}), 404
    msg.is_read = True
    db.session.commit()
    return jsonify({'success': True}), 200

@bp.route('/contact/<int:msg_id>', methods=['DELETE'])
def delete_contact(msg_id):
    msg = ContactMessage.query.get(msg_id)
    if not msg:
        return jsonify({'error': 'Not found'}), 404
    db.session.delete(msg)
    db.session.commit()
    return jsonify({'success': True}), 200

# ============ RETURN & REFUND ============

@bp.route('/returns', methods=['POST'])
def submit_return():
    data = request.get_json()
    if not data.get('order_id') or not data.get('reason') or not data.get('customer_email'):
        return jsonify({'error': 'Missing required fields'}), 400
    order = Order.query.get(data['order_id'])
    if not order or order.status != 'delivered':
        return jsonify({'error': 'Order not eligible for return'}), 400
    existing = ReturnRequest.query.filter_by(order_id=data['order_id']).first()
    if existing:
        return jsonify({'error': 'Return request already submitted for this order'}), 400
    try:
        rr = ReturnRequest(
            order_id=data['order_id'],
            customer_email=data['customer_email'],
            reason=data['reason'],
        )
        db.session.add(rr)
        db.session.commit()
        return jsonify({'success': True, 'data': rr.to_dict()}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@bp.route('/returns', methods=['GET'])
def get_returns():
    email = request.args.get('email')
    query = ReturnRequest.query
    if email:
        query = query.filter_by(customer_email=email)
    returns = query.order_by(ReturnRequest.created_at.desc()).all()
    return jsonify({'success': True, 'data': [r.to_dict() for r in returns]}), 200

@bp.route('/returns/<int:return_id>', methods=['PUT'])
def update_return(return_id):
    rr = ReturnRequest.query.get(return_id)
    if not rr:
        return jsonify({'error': 'Not found'}), 404
    data = request.get_json()
    if data.get('status') in ['pending', 'approved', 'rejected']:
        old_status = rr.status
        rr.status = data['status']
        # Mark as unread for user when admin changes status
        if old_status != rr.status:
            rr.user_read = False
    db.session.commit()
    return jsonify({'success': True, 'data': rr.to_dict()}), 200

@bp.route('/returns/<int:return_id>/read', methods=['PUT'])
def mark_return_read(return_id):
    rr = ReturnRequest.query.get(return_id)
    if not rr:
        return jsonify({'error': 'Not found'}), 404
    rr.user_read = True
    db.session.commit()
    return jsonify({'success': True}), 200

@bp.route('/notifications', methods=['GET'])
def get_notifications():
    """Returns counts for admin notification badge."""
    pending_orders = Order.query.filter_by(status='pending').count()
    unread_contacts = ContactMessage.query.filter_by(is_read=False).count()
    pending_returns = ReturnRequest.query.filter_by(status='pending').count()
    return jsonify({
        'success': True,
        'data': {
            'pending_orders': pending_orders,
            'unread_contacts': unread_contacts,
            'pending_returns': pending_returns,
            'total': pending_orders + unread_contacts + pending_returns,
        }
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
            stock=stock,
            offer_percent=int(data.get('offer_percent', 0) or 0),
            offer_label=str(data.get('offer_label', '') or '').strip(),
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
        if 'offer_percent' in data:
            product.offer_percent = int(data.get('offer_percent') or 0)
        if 'offer_label' in data:
            product.offer_label = str(data.get('offer_label') or '').strip()
        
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
