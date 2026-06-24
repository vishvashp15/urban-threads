import os
import time

from flask import Blueprint, request, jsonify, current_app
from werkzeug.utils import secure_filename

from models import db, Product, Order, OrderItem, ContactMessage, ReturnRequest, Review

bp = Blueprint('api', __name__, url_prefix='/api')

VALID_ORDER_STATUSES = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled']


# ── Helpers ──────────────────────────────────────────────────────────────────

def _save_upload(file) -> str:
    """Save an uploaded file and return its public URL path."""
    filename = secure_filename(file.filename)
    unique_name = f"{int(time.time() * 1000)}_{filename}"
    file.save(os.path.join(current_app.config['UPLOAD_FOLDER'], unique_name))
    return f"/api/uploads/{unique_name}"


def _parse_csv_field(value) -> list:
    """Convert a comma-separated string to a list, or return the list as-is."""
    if isinstance(value, str):
        return [v.strip() for v in value.split(',') if v.strip()]
    return value or []


# ── Products ──────────────────────────────────────────────────────────────────

@bp.route('/products', methods=['GET'])
def get_products():
    """List all products with optional category/gender filters."""
    query = Product.query
    category = request.args.get('category')
    gender = request.args.get('gender')
    if category:
        query = query.filter_by(category=category)
    if gender:
        query = query.filter_by(gender=gender)
    products = query.all()
    return jsonify({'success': True, 'count': len(products), 'data': [p.to_dict() for p in products]}), 200


@bp.route('/products/<int:product_id>', methods=['GET'])
def get_product(product_id):
    """Get a single product by ID."""
    product = Product.query.get(product_id)
    if not product:
        return jsonify({'error': 'Product not found'}), 404
    return jsonify({'success': True, 'data': product.to_dict()}), 200


@bp.route('/products/category/<category>', methods=['GET'])
def get_products_by_category(category):
    """Get products filtered by category."""
    products = Product.query.filter_by(category=category).all()
    return jsonify({'success': True, 'count': len(products), 'category': category, 'data': [p.to_dict() for p in products]}), 200


@bp.route('/products', methods=['POST'])
def create_product():
    """Create a new product — admin only."""
    data = request.form
    required_fields = ['name', 'price', 'category', 'gender', 'description', 'sizes']
    for field in required_fields:
        if not data.get(field):
            return jsonify({'error': f'Missing required field: {field}'}), 400

    if 'image' not in request.files or request.files['image'].filename == '':
        return jsonify({'error': 'Missing required field: image'}), 400

    try:
        price = float(data['price'])
        if price < 0:
            raise ValueError
    except (ValueError, TypeError):
        return jsonify({'error': 'Price must be a valid non-negative number'}), 400

    try:
        stock = int(data.get('stock', 100))
        if stock < 0:
            raise ValueError
    except (ValueError, TypeError):
        return jsonify({'error': 'Stock must be a valid non-negative integer'}), 400

    sizes = _parse_csv_field(data['sizes'])
    if not sizes:
        return jsonify({'error': 'Sizes must be a non-empty list'}), 400

    try:
        image_url = _save_upload(request.files['image'])
        product = Product(
            name=data['name'].strip(),
            price=price,
            category=data['category'].strip(),
            gender=data['gender'].strip(),
            image=image_url,
            description=data['description'].strip(),
            sizes=sizes,
            colors=_parse_csv_field(data.get('colors', '')),
            stock=stock,
            offer_percent=int(data.get('offer_percent') or 0),
            offer_label=str(data.get('offer_label') or '').strip(),
        )
        db.session.add(product)
        db.session.commit()
        return jsonify({'success': True, 'message': 'Product created successfully', 'data': product.to_dict()}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@bp.route('/products/<int:product_id>', methods=['PUT'])
def update_product(product_id):
    """Update a product — admin only."""
    product = Product.query.get(product_id)
    if not product:
        return jsonify({'error': 'Product not found'}), 404

    data = request.form if request.form else (request.get_json(silent=True) or {})

    try:
        if 'name' in data:
            product.name = data['name']
        if 'price' in data:
            product.price = float(data['price'])
        if 'category' in data:
            product.category = data['category']
        if 'gender' in data:
            product.gender = data['gender']
        if 'description' in data:
            product.description = data['description']
        if 'sizes' in data:
            product.sizes = _parse_csv_field(data['sizes'])
        if 'colors' in data:
            product.colors = _parse_csv_field(data['colors'])
        if 'stock' in data:
            product.stock = int(data['stock'])
        if 'offer_percent' in data:
            product.offer_percent = int(data.get('offer_percent') or 0)
        if 'offer_label' in data:
            product.offer_label = str(data.get('offer_label') or '').strip()

        if 'image' in request.files and request.files['image'].filename != '':
            product.image = _save_upload(request.files['image'])
        elif 'image' in data:
            product.image = data['image']

        db.session.commit()
        return jsonify({'success': True, 'message': 'Product updated successfully', 'data': product.to_dict()}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@bp.route('/products/<int:product_id>', methods=['DELETE'])
def delete_product(product_id):
    """Delete a product — admin only."""
    product = Product.query.get(product_id)
    if not product:
        return jsonify({'error': 'Product not found'}), 404
    try:
        db.session.delete(product)
        db.session.commit()
        return jsonify({'success': True, 'message': 'Product deleted successfully'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


# ── Orders ────────────────────────────────────────────────────────────────────

@bp.route('/orders', methods=['GET'])
def get_all_orders():
    """List all orders, optionally filtered by customer email."""
    email = request.args.get('email')
    query = Order.query
    if email:
        query = query.filter_by(customer_email=email)
    orders = query.all()
    return jsonify({'success': True, 'count': len(orders), 'data': [o.to_dict() for o in orders]}), 200


@bp.route('/orders/<int:order_id>', methods=['GET'])
def get_order(order_id):
    """Get a single order by ID."""
    order = Order.query.get(order_id)
    if not order:
        return jsonify({'error': 'Order not found'}), 404
    return jsonify({'success': True, 'data': order.to_dict()}), 200


@bp.route('/orders', methods=['POST'])
def create_order():
    """Place a new order."""
    data = request.get_json()
    required_fields = [
        'customer_name', 'customer_email', 'customer_phone',
        'shipping_address', 'shipping_city', 'shipping_state',
        'shipping_postal_code', 'shipping_country', 'items',
    ]
    for field in required_fields:
        if not data.get(field):
            return jsonify({'error': f'Missing required field: {field}'}), 400

    items = data['items']
    if not items:
        return jsonify({'error': 'Order must contain at least one item'}), 400

    try:
        order = Order(
            customer_name=data['customer_name'],
            customer_email=data['customer_email'],
            customer_phone=data['customer_phone'],
            shipping_address=data['shipping_address'],
            shipping_city=data['shipping_city'],
            shipping_state=data['shipping_state'],
            shipping_postal_code=data['shipping_postal_code'],
            shipping_country=data['shipping_country'],
            payment_method=data.get('payment_method', 'N/A'),
        )

        total_amount = 0
        for item in items:
            product = Product.query.get(item['product_id'])
            if not product:
                return jsonify({'error': f'Product {item["product_id"]} not found'}), 404

            quantity = item.get('quantity', 1)
            if quantity <= 0:
                return jsonify({'error': f'Invalid quantity for product {item["product_id"]}'}), 400
            if product.stock < quantity:
                return jsonify({'error': f'Insufficient stock for product {product.id}. Available: {product.stock}'}), 400

            product.stock -= quantity
            order.items.append(OrderItem(
                product_id=item['product_id'],
                quantity=quantity,
                size=item.get('size', ''),
                color=item.get('color', ''),
                price=product.price,
            ))
            total_amount += product.price * quantity

        order.total_amount = total_amount
        db.session.add(order)
        db.session.commit()
        return jsonify({'success': True, 'message': 'Order created successfully', 'data': order.to_dict()}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@bp.route('/orders/<int:order_id>', methods=['PUT'])
def update_order(order_id):
    """Update order status — admin only."""
    order = Order.query.get(order_id)
    if not order:
        return jsonify({'error': 'Order not found'}), 404

    data = request.get_json()
    if 'status' in data:
        if data['status'] not in VALID_ORDER_STATUSES:
            return jsonify({'error': f'Invalid status. Must be one of: {", ".join(VALID_ORDER_STATUSES)}'}), 400
        if order.status in ['shipped', 'delivered'] and data['status'] == 'cancelled':
            return jsonify({'error': 'Cannot cancel an order that has already been shipped or delivered'}), 400
        order.status = data['status']

    try:
        db.session.commit()
        return jsonify({'success': True, 'message': 'Order updated successfully', 'data': order.to_dict()}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@bp.route('/orders/<int:order_id>/cancel', methods=['POST'])
def cancel_order(order_id):
    """Cancel an order and restock its items."""
    order = Order.query.get(order_id)
    if not order:
        return jsonify({'error': 'Order not found'}), 404
    if order.status in ['cancelled', 'shipped', 'delivered']:
        return jsonify({'error': f'Cannot cancel order with status "{order.status}"'}), 400

    try:
        for item in order.items:
            product = Product.query.get(item.product_id)
            if product and isinstance(product.stock, int):
                product.stock += item.quantity
        order.status = 'cancelled'
        db.session.commit()
        return jsonify({'success': True, 'message': 'Order cancelled successfully', 'data': order.to_dict()}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


# ── Users ─────────────────────────────────────────────────────────────────────

@bp.route('/users', methods=['GET'])
def get_all_users():
    """List all users — admin only."""
    from models import User
    users = User.query.order_by(User.created_at.desc()).all()
    return jsonify({'success': True, 'count': len(users), 'data': [u.to_dict(include_email=True) for u in users]}), 200


# ── Reviews ───────────────────────────────────────────────────────────────────

@bp.route('/products/<int:product_id>/reviews', methods=['GET'])
def get_reviews(product_id):
    """Get all reviews for a product with a summary."""
    reviews = Review.query.filter_by(product_id=product_id).order_by(Review.created_at.desc()).all()
    total = len(reviews)
    avg = round(sum(r.rating for r in reviews) / total, 1) if total else 0
    distribution = {str(i): sum(1 for r in reviews if r.rating == i) for i in range(1, 6)}
    return jsonify({
        'success': True,
        'data': [r.to_dict() for r in reviews],
        'summary': {'total': total, 'average': avg, 'distribution': distribution},
    }), 200


@bp.route('/products/<int:product_id>/reviews', methods=['POST'])
def add_review(product_id):
    """Add a review for a product. Supports JSON and multipart/form-data."""
    if not Product.query.get(product_id):
        return jsonify({'error': 'Product not found'}), 404

    if request.content_type and 'multipart' in request.content_type:
        data = request.form
        verified = data.get('verified_purchase', 'false') == 'true'
    else:
        data = request.get_json() or {}
        verified = bool(data.get('verified_purchase', False))

    username = str(data.get('username', '')).strip()
    rating = data.get('rating')
    title = str(data.get('title', '')).strip()
    body = str(data.get('body', '')).strip()
    user_id = data.get('user_id')

    for field, value in [('username', username), ('rating', rating), ('title', title), ('body', body)]:
        if not value:
            return jsonify({'error': f'Missing field: {field}'}), 400

    rating = int(rating)
    if not 1 <= rating <= 5:
        return jsonify({'error': 'Rating must be between 1 and 5'}), 400

    image_urls = []
    for f in request.files.getlist('images')[:5]:
        if f and f.filename:
            image_urls.append(_save_upload(f))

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
        return jsonify({'error': 'Review not found'}), 404
    review.helpful_count += 1
    db.session.commit()
    return jsonify({'success': True, 'helpful_count': review.helpful_count}), 200


@bp.route('/reviews/<int:review_id>', methods=['DELETE'])
def delete_review(review_id):
    review = Review.query.get(review_id)
    if not review:
        return jsonify({'error': 'Review not found'}), 404
    db.session.delete(review)
    db.session.commit()
    return jsonify({'success': True}), 200


# ── Contact ───────────────────────────────────────────────────────────────────

@bp.route('/contact', methods=['POST'])
def submit_contact():
    """Submit a contact message."""
    data = request.get_json()
    for field in ['name', 'email', 'subject', 'message']:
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
        return jsonify({'error': 'Message not found'}), 404
    msg.is_read = True
    db.session.commit()
    return jsonify({'success': True}), 200


@bp.route('/contact/<int:msg_id>', methods=['DELETE'])
def delete_contact(msg_id):
    msg = ContactMessage.query.get(msg_id)
    if not msg:
        return jsonify({'error': 'Message not found'}), 404
    db.session.delete(msg)
    db.session.commit()
    return jsonify({'success': True}), 200


# ── Returns ───────────────────────────────────────────────────────────────────

@bp.route('/returns', methods=['POST'])
def submit_return():
    """Submit a return request for a delivered order."""
    data = request.get_json()
    if not data.get('order_id') or not data.get('reason') or not data.get('customer_email'):
        return jsonify({'error': 'Missing required fields'}), 400

    order = Order.query.get(data['order_id'])
    if not order or order.status != 'delivered':
        return jsonify({'error': 'Order not eligible for return'}), 400

    if ReturnRequest.query.filter_by(order_id=data['order_id']).first():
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
        return jsonify({'error': 'Return request not found'}), 404
    data = request.get_json()
    new_status = data.get('status')
    if new_status in ['pending', 'approved', 'rejected'] and new_status != rr.status:
        rr.status = new_status
        rr.user_read = False  # notify user of status change
    db.session.commit()
    return jsonify({'success': True, 'data': rr.to_dict()}), 200


@bp.route('/returns/<int:return_id>/read', methods=['PUT'])
def mark_return_read(return_id):
    rr = ReturnRequest.query.get(return_id)
    if not rr:
        return jsonify({'error': 'Return request not found'}), 404
    rr.user_read = True
    db.session.commit()
    return jsonify({'success': True}), 200


# ── Notifications ─────────────────────────────────────────────────────────────

@bp.route('/notifications', methods=['GET'])
def get_notifications():
    """Returns pending counts for the admin notification badge."""
    pending_orders = Order.query.filter_by(status='pending').count()
    unread_contacts = ContactMessage.query.filter_by(is_read=False).count()
    pending_returns = ReturnRequest.query.filter_by(status='pending').count()
    total = pending_orders + unread_contacts + pending_returns
    return jsonify({
        'success': True,
        'data': {
            'pending_orders': pending_orders,
            'unread_contacts': unread_contacts,
            'pending_returns': pending_returns,
            'total': total,
        },
    }), 200
