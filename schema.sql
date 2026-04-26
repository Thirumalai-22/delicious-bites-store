CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    phone TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS admins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS food_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    price REAL NOT NULL,
    category TEXT NOT NULL,
    image_emoji TEXT NOT NULL,
    badge TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS cart (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    food_item_id INTEGER NOT NULL,
    quantity INTEGER DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id),
    FOREIGN KEY(food_item_id) REFERENCES food_items(id)
);

CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    total_amount REAL NOT NULL,
    status TEXT DEFAULT 'Pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS order_details (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL,
    food_item_id INTEGER NOT NULL,
    quantity INTEGER NOT NULL,
    price REAL NOT NULL,
    FOREIGN KEY(order_id) REFERENCES orders(id),
    FOREIGN KEY(food_item_id) REFERENCES food_items(id)
);

-- Insert a default admin
INSERT OR IGNORE INTO admins (username, password) VALUES ('admin', 'admin123');

-- Insert some default food items
INSERT INTO food_items (title, description, price, category, image_emoji, badge) VALUES
('Classic Burger', 'Juicy beef patty with fresh lettuce, tomato, and our secret sauce.', 150, 'Burgers', '🍔', 'Best Seller'),
('Margherita Pizza', 'Classic pizza with fresh mozzarella, tomatoes, basil, and olive oil.', 200, 'Pizza', '🍕', 'Must Try'),
('Cheese Sandwich', 'Grilled sandwich with melted cheese, veggies, and butter.', 80, 'Sandwich', '🥪', NULL),
('Pasta Alfredo', 'Creamy white sauce pasta with vegetables or chicken.', 170, 'Pasta', '🍝', 'Popular'),
('Chocolate Lava Cake', 'Warm chocolate cake with molten chocolate center.', 130, 'Desserts', '🍫', 'Must Try'),
('Fresh Lime Soda', 'Refreshing lime soda with a fizzy twist, perfect for hot days.', 60, 'Beverages', '🍋', NULL);
