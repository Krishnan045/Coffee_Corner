-- Reset Database: Clear all users except for the admin
USE coffee_corner_db;

-- Deleting users who are not admins
-- This will also cascade delete their orders and order_items due to foreign key constraints
DELETE FROM users WHERE role != 'admin';

-- Alternatively, if you want to be extremely precise:
-- DELETE FROM users WHERE email != 'admin@coffeecorner.com';

SELECT 'Database users reset successfully. Admin retained.' as info;
