const bcrypt = require('bcryptjs');
const db = require('./config/db');

async function resetAdmin() {
  try {
    const hash = await bcrypt.hash('Admin@123', 10);
    await db.execute('UPDATE users SET password_hash = ? WHERE email = ?', [hash, 'admin@coffeecorner.com']);
    console.log('Admin password successfully reset!');
  } catch (err) {
    console.error('Error resetting admin password:', err);
  } finally {
    process.exit();
  }
}

resetAdmin();
