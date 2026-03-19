-- Coffee Corner Database Schema
-- Auto-runs on first container start

USE coffee_corner_db;

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    phone VARCHAR(15),
    address VARCHAR(255),
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('user', 'admin') DEFAULT 'user',
    is_verified BOOLEAN DEFAULT FALSE,
    otp_code VARCHAR(6),
    otp_expiry TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Products table
CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    category VARCHAR(50),
    image_url VARCHAR(255),
    available BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Orders table
CREATE TABLE IF NOT EXISTS orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    total_amount DECIMAL(10,2) NOT NULL,
    status ENUM('pending','paid','failed','refunded') DEFAULT 'pending',
    distance DECIMAL(5,2),
    razorpay_order_id VARCHAR(100),
    razorpay_payment_id VARCHAR(100),
    razorpay_signature VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Order items table
CREATE TABLE IF NOT EXISTS order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    product_name VARCHAR(150) NOT NULL,
    product_image VARCHAR(255),
    price DECIMAL(10,2) NOT NULL,
    quantity INT NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
);

-- Contact messages table
CREATE TABLE IF NOT EXISTS contact_messages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100),
    email VARCHAR(150),
    phone VARCHAR(15),
    message TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Seed: Admin account (ID: admin@coffeecorner.com, Password: Admin@123)
INSERT IGNORE INTO users (name, email, phone, password_hash, role, is_verified)
VALUES (
    'Admin',
    'admin@coffeecorner.com',
    '+919876543210',
    '$2a$10$WhWV6IEo0rvpYvD8fZWvLbydE2wwCmNW2Gk5nM4.CZ',
    'admin',
    TRUE
);

-- Seed: Sample products
INSERT IGNORE INTO products (name, description, price, category, image_url) VALUES
('Classic Espresso Shot', 'Strong and bold classic coffee shot.', 120.00, 'Espresso', 'images/Espresso/esperroso.jpg'),
('Rich Crema Espresso', 'Perfect balance of coffee.', 150.00, 'Espresso', 'images/Espresso/esperroso1.png'),
('Italian Demitasse Espresso', 'Smooth milk blended rich espresso.', 165.00, 'Espresso', 'images/Espresso/esperroso2.png'),
('Premium Single Espresso', 'Strong and bold classic coffee shot.', 180.00, 'Espresso', 'images/Espresso/esperroso3.png'),
('Midnight Brew', 'Pure coffee. No compromises.', 70.00, 'Black Coffee', 'images/black coffee/blackcoffee.jpg'),
('Dark Roast Classic', 'Bold, dark, and unapologetic.', 85.00, 'Black Coffee', 'images/black coffee/blackcoffee1.jpg'),
('Pure Black Blend', 'Strength in every sip.', 99.00, 'Black Coffee', 'images/black coffee/blackcoffee2.jpg'),
('Bold Horizon', 'Wake up to real coffee.', 120.00, 'Black Coffee', 'images/black coffee/blackcoffee3.jpg'),
('Classic Italian Affogato', 'Bold flavor, timeless tradition.', 250.00, 'Affogato', 'images/Caffe latte/affagota/affagoto.jpg'),
('Espresso Over Vanilla Bliss', 'Intense taste, instant energy.', 299.00, 'Affogato', 'images/Caffe latte/affagota/affagoto1.jpg'),
('Creamy Coffee Indulgence', 'Rich aroma, bold character.', 349.00, 'Affogato', 'images/Caffe latte/affagota/affagoto2.jpg'),
('Hot & Cold Fusion Dessert', 'Deep, dark, and delicious.', 399.00, 'Affogato', 'images/Caffe latte/affagota/affagoto3.jpg'),
('Velvet Mark Macchiato', 'Strong core, soft finish.', 149.00, 'Macchiato', 'images/Macchiato/mack1.jpg'),
('Golden Foam Macchiato', 'Small cup, refined taste.', 169.00, 'Macchiato', 'images/Macchiato/mack2.jpg'),
('Signature Italian Macchiato', 'Intensity with a smooth touch.', 189.00, 'Macchiato', 'images/Macchiato/mack3.jpg'),
('Bold Touch Macchiato', 'Rich espresso, lightly kissed.', 219.00, 'Macchiato', 'images/Macchiato/macchiato4.jpg');
