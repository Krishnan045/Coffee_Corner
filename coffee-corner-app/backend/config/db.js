const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT) || 3306,
  database: process.env.DB_NAME || 'coffee_corner_db',
  user: process.env.DB_USER || 'coffee_user',
  password: process.env.DB_PASSWORD || 'coffee_pass_2024',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

module.exports = pool;
