const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const Razorpay = require('razorpay');
const db = require('../config/db');
const { authMiddleware } = require('../middleware/auth');
const { sendOrderConfirmationEmail, sendOrderSMS } = require('../config/notifications');

const getRazorpay = () => new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_placeholder',
  key_secret: process.env.RAZORPAY_KEY_SECRET || 'placeholder_secret',
});


// POST /api/payment/create-order
router.post('/create-order', authMiddleware, async (req, res) => {
  try {
    const { items, address } = req.body;
    
    if (!items || !Array.isArray(items)) {
      return res.status(400).json({ message: 'Invalid or missing items' });
    }

    // Update user address if provided
    if (address) {
      await db.execute('UPDATE users SET address = ? WHERE id = ?', [address, req.user.id]);
    }

    // Offer Logic Configuration
    const OFFER_ITEMS = [
      'Classic Espresso Shot',
      'Midnight Brew',
      'Classic Italian Affogato',
      'Signature Italian Macchiato'
    ];

    const calculateItemTotal = (item) => {
      const price = Number(item.price) || 0;
      const quantity = Number(item.quantity) || 0;

      if (OFFER_ITEMS.includes(item.name)) {
        if (price < 200) {
          // BOGO: Pay for half (round up if odd)
          const chargedQty = Math.ceil(quantity / 2);
          return price * chargedQty;
        } else {
          // B2G1: Pay for 2 out of every 3
          const freeUnits = Math.floor(quantity / 3);
          const chargedQty = quantity - freeUnits;
          return price * chargedQty;
        }
      }
      return price * quantity;
    };

    const totalCalculated = items.reduce((sum, i) => sum + calculateItemTotal(i), 0);
    const total = isNaN(totalCalculated) ? 0 : totalCalculated;
    const amountInPaise = Math.round(total * 100);

    // Create DB order first
    const [orderResult] = await db.execute(
      'INSERT INTO orders (user_id, total_amount, status) VALUES (?, ?, "pending")',
      [req.user.id, total]
    );
    const orderId = orderResult.insertId;

    // Save order items
    for (const item of items) {
      const itemTotal = calculateItemTotal(item);
      await db.execute(
        'INSERT INTO order_items (order_id, product_name, product_image, price, quantity) VALUES (?, ?, ?, ?, ?)',
        [orderId, item.name, item.image || '', item.price, item.quantity]
      );
    }

    // Create Razorpay order
    let razorpayOrder = null;
    try {
      const instance = getRazorpay();
      razorpayOrder = await instance.orders.create({
        amount: amountInPaise,
        currency: 'INR',
        receipt: `order_${orderId}`,
        notes: { order_db_id: orderId, user_id: req.user.id }
      });

      await db.execute('UPDATE orders SET razorpay_order_id = ? WHERE id = ?',
        [razorpayOrder.id, orderId]);
    } catch (rzpErr) {
      console.error('[RAZORPAY CREATE ERROR]', rzpErr.message);
      // Return mock order for demo/test when no real keys
      return res.json({
        orderId,
        razorpayOrderId: `demo_order_${orderId}`,
        amount: amountInPaise,
        currency: 'INR',
        keyId: process.env.RAZORPAY_KEY_ID || 'rzp_test_placeholder',
        demo: true
      });
    }

    res.json({
      orderId,
      razorpayOrderId: razorpayOrder.id,
      amount: amountInPaise,
      currency: 'INR',
      keyId: process.env.RAZORPAY_KEY_ID
    });
  } catch (err) {
    console.error('[CREATE ORDER ERROR]', err);
    res.status(500).json({ 
      message: 'Failed to create order', 
      error: err.message,
      stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
    });
  }
});

// POST /api/payment/verify
router.post('/verify', authMiddleware, async (req, res) => {
  try {
    const { orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature, demo } = req.body;

    let isValid = false;

    if (demo) {
      // Demo mode: accept payment
      isValid = true;
    } else {
      // Verify Razorpay signature
      const body = razorpayOrderId + '|' + razorpayPaymentId;
      const expectedSignature = crypto
        .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || 'placeholder_secret')
        .update(body)
        .digest('hex');
      isValid = expectedSignature === razorpaySignature;
    }

    if (!isValid) {
      await db.execute('UPDATE orders SET status = "failed" WHERE id = ?', [orderId]);
      return res.status(400).json({ message: 'Payment verification failed' });
    }

    // Update order status
    await db.execute(
      'UPDATE orders SET status = "paid", razorpay_payment_id = ?, razorpay_signature = ? WHERE id = ?',
      [razorpayPaymentId || 'demo', razorpaySignature || 'demo', orderId]
    );

    // Get order details for notifications
    const [orderRows] = await db.execute('SELECT * FROM orders WHERE id = ?', [orderId]);
    const [items] = await db.execute('SELECT * FROM order_items WHERE order_id = ?', [orderId]);
    const [userRows] = await db.execute('SELECT * FROM users WHERE id = ?', [req.user.id]);

    if (userRows.length > 0) {
      const user = userRows[0];
      const order = orderRows[0];
      sendOrderConfirmationEmail(user.email, user.name, orderId, items, order.total_amount).catch(console.error);
      sendOrderSMS(user.phone, user.name, orderId, order.total_amount, items).catch(console.error);
    }

    res.json({ message: 'Payment successful', orderId });
  } catch (err) {
    console.error('[VERIFY ERROR]', err);
    res.status(500).json({ message: 'Payment verification error' });
  }
});

// GET /api/payment/orders (user's orders)
router.get('/orders', authMiddleware, async (req, res) => {
  try {
    const [orders] = await db.execute(
      'SELECT o.*, GROUP_CONCAT(oi.product_name SEPARATOR ", ") as items_summary FROM orders o LEFT JOIN order_items oi ON o.id = oi.order_id WHERE o.user_id = ? GROUP BY o.id ORDER BY o.created_at DESC',
      [req.user.id]
      
    );
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch orders' });
  }
});

module.exports = router;
