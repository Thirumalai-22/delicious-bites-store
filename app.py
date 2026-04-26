from flask import Flask, render_template, request, jsonify, session, redirect, url_for
import sqlite3
import os
from functools import wraps

app = Flask(__name__)
app.secret_key = 'your_secret_key_here'
DB_PATH = os.path.join('database', 'db.sqlite')

def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def login_required(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if 'user_id' not in session:
            return jsonify({'success': False, 'message': 'Authentication required'}), 401
        return f(*args, **kwargs)
    return decorated_function

def admin_required(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if 'admin_id' not in session:
            return redirect(url_for('admin_login'))
        return f(*args, **kwargs)
    return decorated_function

@app.route('/')
def index():
    conn = get_db()
    food_items = conn.execute('SELECT * FROM food_items').fetchall()
    
    cart_count = 0
    if 'user_id' in session:
        cart_row = conn.execute('SELECT SUM(quantity) as count FROM cart WHERE user_id = ?', (session['user_id'],)).fetchone()
        if cart_row and cart_row['count']:
            cart_count = cart_row['count']
    
    admin_data = None
    if 'admin_id' in session:
        orders = conn.execute('''
            SELECT o.id, u.name, o.total_amount, o.status, o.created_at
            FROM orders o JOIN users u ON o.user_id = u.id ORDER BY o.id DESC
        ''').fetchall()
        admin_data = {
            'orders': orders,
            'food_items': food_items
        }
            
    conn.close()
    return render_template('index.html', food_items=food_items, cart_count=cart_count, admin_data=admin_data)

@app.route('/api/admin/login', methods=['POST'])
def api_admin_login():
    data = request.get_json()
    username = data.get('username')
    password = data.get('password')
    
    conn = get_db()
    admin = conn.execute('SELECT * FROM admins WHERE username = ? AND password = ?', (username, password)).fetchone()
    conn.close()
    
    if admin:
        session['admin_id'] = admin['id']
        return jsonify({'success': True, 'message': 'Admin login successful'})
    else:
        return jsonify({'success': False, 'message': 'Invalid admin credentials'}), 401

@app.route('/api/login', methods=['POST'])
def login():
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')
    
    conn = get_db()
    user = conn.execute('SELECT * FROM users WHERE email = ? AND password = ?', (email, password)).fetchone()
    conn.close()
    
    if user:
        session['user_id'] = user['id']
        session['user_name'] = user['name']
        return jsonify({'success': True, 'message': 'Login successful'})
    else:
        return jsonify({'success': False, 'message': 'Invalid credentials'}), 401

@app.route('/api/register', methods=['POST'])
def register():
    data = request.get_json()
    name = data.get('name')
    email = data.get('email')
    password = data.get('password')
    phone = data.get('phone')
    
    conn = get_db()
    try:
        conn.execute('INSERT INTO users (name, email, password, phone) VALUES (?, ?, ?, ?)', (name, email, password, phone))
        conn.commit()
        user_id = conn.execute('SELECT last_insert_rowid()').fetchone()[0]
        session['user_id'] = user_id
        session['user_name'] = name
        conn.close()
        return jsonify({'success': True, 'message': 'Registration successful'})
    except sqlite3.IntegrityError:
        conn.close()
        return jsonify({'success': False, 'message': 'Email already exists'}), 400

@app.route('/api/logout')
def logout():
    session.pop('user_id', None)
    session.pop('user_name', None)
    return redirect(url_for('index'))

@app.route('/api/cart/add', methods=['POST'])
@login_required
def add_to_cart():
    data = request.get_json()
    food_item_id = data.get('food_item_id')
    user_id = session['user_id']
    
    conn = get_db()
    # Check if exists
    cart_item = conn.execute('SELECT * FROM cart WHERE user_id = ? AND food_item_id = ?', (user_id, food_item_id)).fetchone()
    
    if cart_item:
        conn.execute('UPDATE cart SET quantity = quantity + 1 WHERE id = ?', (cart_item['id'],))
    else:
        conn.execute('INSERT INTO cart (user_id, food_item_id, quantity) VALUES (?, ?, 1)', (user_id, food_item_id))
        
    conn.commit()
    
    # Get total count
    cart_row = conn.execute('SELECT SUM(quantity) as count FROM cart WHERE user_id = ?', (user_id,)).fetchone()
    count = cart_row['count'] if cart_row and cart_row['count'] else 0
    conn.close()
    
    return jsonify({'success': True, 'cart_count': count})

@app.route('/api/cart', methods=['GET'])
@login_required
def get_cart():
    user_id = session['user_id']
    conn = get_db()
    items = conn.execute('''
        SELECT c.id as cart_id, c.quantity, f.id as food_id, f.title, f.price, f.image_emoji
        FROM cart c
        JOIN food_items f ON c.food_item_id = f.id
        WHERE c.user_id = ?
    ''', (user_id,)).fetchall()
    conn.close()
    
    cart_items = [dict(i) for i in items]
    total = sum(i['price'] * i['quantity'] for i in cart_items)
    
    return jsonify({'success': True, 'items': cart_items, 'total': total})

@app.route('/api/cart/update', methods=['POST'])
@login_required
def update_cart():
    data = request.get_json()
    cart_id = data.get('cart_id')
    action = data.get('action')
    user_id = session['user_id']
    
    conn = get_db()
    item = conn.execute('SELECT quantity FROM cart WHERE id = ? AND user_id = ?', (cart_id, user_id)).fetchone()
    if item:
        new_quantity = item['quantity'] + (1 if action == 'increase' else -1)
        if new_quantity > 0:
            conn.execute('UPDATE cart SET quantity = ? WHERE id = ?', (new_quantity, cart_id))
        else:
            conn.execute('DELETE FROM cart WHERE id = ?', (cart_id,))
        conn.commit()
    conn.close()
    return jsonify({'success': True})

@app.route('/api/checkout', methods=['POST'])
@login_required
def checkout():
    user_id = session['user_id']
    conn = get_db()
    
    items = conn.execute('''
        SELECT c.food_item_id, c.quantity, f.price
        FROM cart c
        JOIN food_items f ON c.food_item_id = f.id
        WHERE c.user_id = ?
    ''', (user_id,)).fetchall()
    
    if not items:
        return jsonify({'success': False, 'message': 'Cart is empty'})
        
    total_amount = sum(i['price'] * i['quantity'] for i in items)
    
    conn.execute('INSERT INTO orders (user_id, total_amount) VALUES (?, ?)', (user_id, total_amount))
    order_id = conn.execute('SELECT last_insert_rowid()').fetchone()[0]
    
    for item in items:
        conn.execute('INSERT INTO order_details (order_id, food_item_id, quantity, price) VALUES (?, ?, ?, ?)',
                     (order_id, item['food_item_id'], item['quantity'], item['price']))
                     
    conn.execute('DELETE FROM cart WHERE user_id = ?', (user_id,))
    conn.commit()
    conn.close()
    
    return jsonify({'success': True, 'message': 'Order placed successfully'})

# --- Admin Routes ---

@app.route('/my_orders')
@login_required
def my_orders():
    user_id = session['user_id']
    conn = get_db()
    orders = conn.execute('SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC', (user_id,)).fetchall()
    
    order_list = []
    for o in orders:
        items = conn.execute('''
            SELECT f.title, od.quantity, od.price 
            FROM order_details od
            JOIN food_items f ON od.food_item_id = f.id
            WHERE od.order_id = ?
        ''', (o['id'],)).fetchall()
        order_list.append({
            'id': o['id'],
            'total': o['total_amount'],
            'status': o['status'],
            'date': o['created_at'],
            'items': [dict(i) for i in items]
        })
    conn.close()
    return render_template('orders.html', orders=order_list)

@app.route('/admin')
def admin_index():
    if 'admin_id' in session:
        return redirect(url_for('index', page='admin-dashboard'))
    return redirect(url_for('admin_login'))

@app.route('/admin/login', methods=['GET', 'POST'])
def admin_login():
    if request.method == 'POST':
        username = request.form['username']
        password = request.form['password']
        conn = get_db()
        admin = conn.execute('SELECT * FROM admins WHERE username = ? AND password = ?', (username, password)).fetchone()
        conn.close()
        if admin:
            session['admin_id'] = admin['id']
            return redirect(url_for('index', page='admin-dashboard'))
        else:
            return render_template('admin_login.html', error='Invalid Credentials')
    return render_template('admin_login.html')

@app.route('/admin/dashboard')
@admin_required
def admin_dashboard():
    conn = get_db()
    orders = conn.execute('''
        SELECT o.id, u.name, o.total_amount, o.status, o.created_at
        FROM orders o JOIN users u ON o.user_id = u.id ORDER BY o.id DESC
    ''').fetchall()
    food_items = conn.execute('SELECT * FROM food_items').fetchall()
    conn.close()
    return render_template('admin_dashboard.html', orders=orders, food_items=food_items)

@app.route('/admin/food/add', methods=['POST'])
@admin_required
def admin_add_food():
    title = request.form['title']
    description = request.form['description']
    price = request.form['price']
    category = request.form['category']
    image_emoji = request.form['image_emoji']
    badge = request.form.get('badge', '')
    
    conn = get_db()
    conn.execute('INSERT INTO food_items (title, description, price, category, image_emoji, badge) VALUES (?, ?, ?, ?, ?, ?)',
                 (title, description, price, category, image_emoji, badge))
    conn.commit()
    conn.close()
    return redirect(url_for('index', page='admin-dashboard'))

@app.route('/admin/food/delete/<int:id>')
@admin_required
def admin_delete_food(id):
    conn = get_db()
    conn.execute('DELETE FROM food_items WHERE id = ?', (id,))
    conn.commit()
    conn.close()
    return redirect(url_for('index', page='admin-dashboard'))

@app.route('/admin/order/update/<int:id>', methods=['POST'])
@admin_required
def admin_update_order(id):
    status = request.form['status']
    conn = get_db()
    conn.execute('UPDATE orders SET status = ? WHERE id = ?', (status, id))
    conn.commit()
    conn.close()
    return redirect(url_for('index', page='admin-dashboard'))

@app.route('/admin/logout')
def admin_logout():
    session.pop('admin_id', None)
    return redirect(url_for('admin_login'))

if __name__ == '__main__':
    app.run(debug=True, port=5000)
