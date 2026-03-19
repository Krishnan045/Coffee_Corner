-- Disable foreign key checks to allow truncation
SET FOREIGN_KEY_CHECKS = 0;

-- Truncate all data tables
TRUNCATE TABLE coffee_corner_db.order_items;
TRUNCATE TABLE coffee_corner_db.orders;
TRUNCATE TABLE coffee_corner_db.contact_messages;

-- Reset users but keep admin
DELETE FROM coffee_corner_db.users WHERE role != 'admin' OR email != 'admin@coffeecorner.com';
UPDATE coffee_corner_db.users SET id = 1 WHERE email = 'admin@coffeecorner.com';
ALTER TABLE coffee_corner_db.users AUTO_INCREMENT = 2;

-- Reset other auto-increments
ALTER TABLE coffee_corner_db.orders AUTO_INCREMENT = 1;
ALTER TABLE coffee_corner_db.order_items AUTO_INCREMENT = 1;
ALTER TABLE coffee_corner_db.contact_messages AUTO_INCREMENT = 1;

-- Re-enable foreign key checks
SET FOREIGN_KEY_CHECKS = 1;

-- Verify
SELECT 'Users Count' as info, COUNT(*) FROM coffee_corner_db.users;
SELECT 'Orders Count' as info, COUNT(*) FROM coffee_corner_db.orders;
