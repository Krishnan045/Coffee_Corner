const nodemailer = require('nodemailer');

const getTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.EMAIL_PORT) || 587,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
};

const sendRegistrationEmail = async (to, name) => {
  if (!process.env.EMAIL_USER || process.env.EMAIL_USER === 'your_email@gmail.com') {
    console.log('[EMAIL SKIPPED] No real email configured. Would send to:', to);
    return;
  }
  try {
    const transporter = getTransporter();
    await transporter.sendMail({
      from: `"Coffee Corner ☕" <${process.env.EMAIL_USER}>`,
      to,
      subject: 'Welcome to Coffee Corner! ☕',
      html: `
        <div style="font-family:Poppins,sans-serif;background:#3a0f0f;color:white;padding:30px;border-radius:20px;max-width:500px;margin:auto">
          <h2 style="color:#ffa726">Welcome, ${name}! ☕</h2>
          <p>Thank you for registering at <strong>Coffee Corner</strong>.</p>
          <p>Your account has been created successfully. Enjoy our freshly brewed coffees!</p>
          <a href="${process.env.FRONTEND_URL}" style="background:#ffa726;color:#000;padding:12px 25px;border-radius:25px;text-decoration:none;font-weight:bold;display:inline-block;margin-top:15px">Visit Coffee Corner</a>
          <p style="margin-top:20px;color:#c4a090;font-size:12px">© 2026 Coffee Corner. All rights reserved.</p>
        </div>
      `,
    });
    console.log('[EMAIL] Registration email sent to:', to);
  } catch (err) {
    console.error('[EMAIL ERROR]', err.message);
  }
};

const sendOTPEmail = async (to, otp) => {
  if (!process.env.EMAIL_USER || process.env.EMAIL_USER === 'your_email@gmail.com') {
    console.log('\n--- [EMAIL OTP SIMULATION] ---');
    console.log('To:', to);
    console.log('OTP:', otp);
    console.log('------------------------------\n');
    return;
  }
  try {
    const transporter = getTransporter();
    await transporter.sendMail({
      from: `"Coffee Corner ☕" <${process.env.EMAIL_USER}>`,
      to,
      subject: 'Verify Your Coffee Corner Account ☕',
      html: `
        <div style="font-family:Poppins,sans-serif;background:#3a0f0f;color:white;padding:30px;border-radius:20px;max-width:450px;margin:auto;text-align:center">
          <h2 style="color:#ffa726">Verification Code</h2>
          <p>Please use the following 6-digit code to verify your account:</p>
          <div style="background:#5a1e0e;padding:15px;border-radius:10px;font-size:32px;letter-spacing:10px;font-weight:bold;color:#ffa726;margin:20px 0">
            ${otp}
          </div>
          <p style="color:#c4a090;font-size:14px">This code will expire in 10 minutes.</p>
          <p style="margin-top:20px;color:#9a7060;font-size:11px">© 2026 Coffee Corner. All rights reserved.</p>
        </div>
      `,
    });
    console.log('[EMAIL] OTP email sent to:', to);
  } catch (err) {
    console.error('[EMAIL OTP ERROR]', err.message);
  }
};

const sendOrderConfirmationEmail = async (to, name, orderId, items, total) => {
  if (!process.env.EMAIL_USER || process.env.EMAIL_USER === 'your_email@gmail.com') {
    console.log('[EMAIL SKIPPED] Would send order confirmation to:', to);
    return;
  }
  try {
    const transporter = getTransporter();
    const itemRows = items.map(i =>
      `<tr><td style="padding:8px;color:#f5d7c5">${i.product_name}</td><td style="padding:8px;color:#ffb84d">x${i.quantity}</td><td style="padding:8px;color:#ffa726">₹${i.price * i.quantity}</td></tr>`
    ).join('');
    await transporter.sendMail({
      from: `"Coffee Corner ☕" <${process.env.EMAIL_USER}>`,
      to,
      subject: `Order Confirmed! #${orderId} — Coffee Corner`,
      html: `
        <div style="font-family:Poppins,sans-serif;background:#3a0f0f;color:white;padding:30px;border-radius:20px;max-width:550px;margin:auto">
          <h2 style="color:#ffa726;text-align:center">Order Confirmed! ☕</h2>
          <p>Hi <strong>${name}</strong>,</p>
          <p>Your order <strong>#${orderId}</strong> has been successfully placed. We're getting your beans ready!</p>
          
          <div style="background:#4a1a1a;padding:15px;border-radius:15px;margin:20px 0;border-left:5px solid #ffa726">
             <p style="margin:0;color:#ffb84d;font-style:italic;font-size:18px;text-align:center">"Brewed with love, served with passion!"</p>
          </div>

          <table style="width:100%;border-collapse:collapse;margin:15px 0">
            <tr style="background:#6b3e16"><th style="padding:10px;text-align:left;border-bottom:1px solid #8e5a32">Item</th><th style="padding:10px;border-bottom:1px solid #8e5a32">Qty</th><th style="padding:10px;text-align:right;border-bottom:1px solid #8e5a32">Price</th></tr>
            ${itemRows}
            <tr style="background:#5a1e0e"><td colspan="2" style="padding:10px;font-weight:bold">Total Paid</td><td style="padding:10px;color:#ffa726;font-weight:bold;text-align:right">₹${total}</td></tr>
          </table>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:15px;margin-top:20px;background:#2a0a0a;padding:15px;border-radius:12px">
            <div>
              <p style="margin:0;color:#c4a090;font-size:13px">Order Time</p>
              <p style="margin:5px 0;font-weight:bold;color:#f5d7c5">${new Date().toLocaleString()}</p>
            </div>
            <div>
              <p style="margin:0;color:#c4a090;font-size:13px">Est. Delivery</p>
              <p style="margin:5px 0;font-weight:bold;color:#ffa726">30 - 45 Minutes</p>
            </div>
          </div>

          <div style="margin-top:30px;padding-top:20px;border-top:1px solid #6b3e16;text-align:center">
            <p style="color:#f5d7c5">Thank you for choosing <strong>Coffee Corner</strong>! We can't wait for you to taste our brew.</p>
            <p style="color:#c4a090;font-size:14px">Need help? 📞 +91 8610656424</p>
            <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}" style="background:#ffa726;color:#000;padding:12px 25px;border-radius:25px;text-decoration:none;font-weight:bold;display:inline-block;margin-top:15px">Order Your Next Cup</a>
          </div>

          <p style="margin-top:40px;color:#9a7060;font-size:11px;text-align:center">© 2026 Coffee Corner. All rights reserved.</p>
        </div>
      `,
    });
    console.log('[EMAIL] Order confirmation sent to:', to);
  } catch (err) {
    console.error('[EMAIL ERROR]', err.message);
  }
};

const sendRegistrationSMS = async (phone, name) => {
  const cleanPhone = phone ? phone.replace(/\D/g, '') : null;
  const message = `Welcome to Coffee Corner, ${name}! ☕ Your account is ready. Enjoy our freshly brewed coffees!`;
  if (!process.env.FAST2SMS_KEY || process.env.FAST2SMS_KEY.trim() === '') {
    console.log('\n--- [SMS SIMULATION] ---');
    console.log('To:', cleanPhone || phone);
    console.log('Message:', message);
    console.log('------------------------\n');
    return;
  }
  try {
    const fast2sms = require('fast-two-sms');
    const response = await fast2sms.sendMessage({
      authorization: process.env.FAST2SMS_KEY,
      message,
      numbers: [cleanPhone || phone]
    });
    console.log('[SMS] Registration SMS response:', response);
  } catch (err) {
    console.error('[SMS ERROR]', err.message || err);
  }
};

const sendOrderSMS = async (phone, name, orderId, total, items) => {
  const cleanPhone = phone ? phone.replace(/\D/g, '') : null;
  const itemsSummary = items ? items.map(i => `${i.quantity}x ${i.product_name}`).join(', ') : 'Coffee';
  const websiteUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
  const supportPhone = '+91 8610656424';
  const orderTime = new Date().toLocaleString();
  
  const message = `Hi ${name}, order #${orderId} confirmed! ☕\nItems: ${itemsSummary}\nTotal: ₹${total}\nTime: ${orderTime}\nEst. Delivery: 30-45 mins.\n\nSupport: ${supportPhone}\nNext Order: ${websiteUrl}\n\nThank you for choosing Coffee Corner! "Brewed with love, served with passion!"`;

  if (!process.env.FAST2SMS_KEY || process.env.FAST2SMS_KEY.trim() === '') {
    console.log('\n--- [SMS SIMULATION] ---');
    console.log('To:', cleanPhone || phone);
    console.log('Message:', message);
    console.log('------------------------\n');
    return;
  }

  try {
    const fast2sms = require('fast-two-sms');
    const response = await fast2sms.sendMessage({
      authorization: process.env.FAST2SMS_KEY,
      message: message,
      numbers: [cleanPhone || phone]
    });
    console.log('[SMS] Order SMS response:', response);
  } catch (err) {
    console.error('[SMS ERROR]', err.message || err);
  }
};

module.exports = {
  sendOTPEmail,
  sendRegistrationEmail,
  sendOrderConfirmationEmail,
  sendRegistrationSMS,
  sendOrderSMS,
};
