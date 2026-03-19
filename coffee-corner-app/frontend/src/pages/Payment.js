import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { paymentAPI, authAPI } from '../api';

export default function Payment() {
  const { cart, total, clearCart, totalSavings } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [orderId, setOrderId] = useState(null);
  const [error, setError] = useState('');

  const [address, setAddress] = useState(user?.address || '');
  const [showPopup, setShowPopup] = useState(false);

  useEffect(() => {
    if (!user) navigate('/login', { state: { from: '/payment' } });
    if (cart.length === 0 && !success) navigate('/cart');
  }, [user, cart, navigate, success]);

  const loadRazorpay = () => {
    return new Promise((resolve) => {
      if (window.Razorpay) return resolve(true);
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handlePayment = async () => {
    if (!address) {
      setError('Please provide a delivery address.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      // Create order with address
      const { data } = await paymentAPI.createOrder({
        items: cart,
        address
      });

      if (data.demo) {
        // Demo mode — simulate success
        await paymentAPI.verifyPayment({
          orderId: data.orderId,
          razorpayOrderId: data.razorpayOrderId,
          razorpayPaymentId: 'demo_pay_' + Date.now(),
          razorpaySignature: 'demo_sig',
          demo: true,
        });
        setOrderId(data.orderId);
        setOrderId(data.orderId);
        setSuccess(true);
        clearCart();
        setLoading(false);
        return;
      }

      const loaded = await loadRazorpay();
      if (!loaded) {
        setError('Failed to load payment gateway. Please try again.');
        setLoading(false);
        return;
      }

      const options = {
        key: data.keyId,
        amount: data.amount,
        currency: data.currency,
        name: 'Coffee Corner',
        description: 'Coffee Order Payment',
        order_id: data.razorpayOrderId,
        prefill: {
          name: user?.name,
          email: user?.email,
          contact: user?.phone || '',
        },
        theme: { color: '#ffa726' },
        handler: async (response) => {
          try {
            await paymentAPI.verifyPayment({
              orderId: data.orderId,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });
            setOrderId(data.orderId);
            setOrderId(data.orderId);
            setSuccess(true);
            clearCart();
          } catch {
            setError('Payment verification failed. Contact support.');
          }
          setLoading(false);
        },
        modal: {
          ondismiss: () => setLoading(false),
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', (resp) => {
        setError('Payment failed: ' + resp.error.description);
        setLoading(false);
      });
      rzp.open();
    } catch (err) {
      console.error('PAYMENT_ERROR:', err);
      setError(err?.response?.data?.error || err?.response?.data?.message || err?.message || 'Failed to initiate payment.');
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="wrapper">
        <Navbar />
        <div className="payment-page">
          <div className="payment-success">
            <div className="success-slogan" style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#ffa726', marginBottom: '20px', textShadow: '0 2px 10px rgba(0,0,0,0.3)' }}>
              Freshly Brewed Joy is on its Way! ☕✨
            </div>
            <h2>Payment Successful!</h2>
            <p>Order #{orderId} confirmed. A confirmation email & SMS has been sent to you.</p>
            <p style={{ color: '#ffb84d', marginBottom: 20 }}>Thank you for choosing Coffee Corner!</p>

            <button className="pay-btn" style={{ maxWidth: 300, margin: '0 auto' }} onClick={() => navigate('/')}>
              Back to Home
            </button>
            <button className="add-products-btn" style={{ maxWidth: 300, margin: '10px auto 0' }} onClick={() => navigate('/products')}>
              Order More Coffee
            </button>

            {/* Coffee Letter Pop-up Modal */}
            <div style={{
              position: 'fixed',
              top: 0,
              left: 0,
              width: '100vw',
              height: '100vh',
              background: 'rgba(0,0,0,0.9)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 9999,
              animation: 'fadeIn 0.4s ease-out'
            }}>
              <div style={{
                background: '#fcf5e5',
                width: '90%',
                maxWidth: '450px',
                padding: '40px 30px',
                borderRadius: '4px',
                boxShadow: '0 30px 60px rgba(0,0,0,0.8)',
                border: '12px solid #3a0f0f',
                color: '#3a0f0f',
                textAlign: 'center',
                fontFamily: '"Georgia", serif',
                backgroundImage: 'repeating-linear-gradient(#fcf5e5 0px, #fcf5e5 24px, #e8dfcf 25px)', // Lined paper effect
                position: 'relative'
              }}>
                <div style={{ position: 'absolute', top: -30, right: -30, fontSize: '60px', transform: 'rotate(15deg)' }}>📜</div>
                <div style={{ fontSize: '50px', marginBottom: '15px' }}>☕</div>
                <h3 style={{ fontSize: '24px', color: '#5a1e0e', marginBottom: '20px', textTransform: 'uppercase', letterSpacing: '2px', borderBottom: '2px solid #5a1e0e', display: 'inline-block' }}>
                  The Coffee Letter
                </h3>
                <p style={{ fontSize: '19px', lineHeight: '1.8', color: '#3a0f0f', margin: '20px 0', fontStyle: 'italic' }}>
                  "Dear Valued Customer,<br /><br />
                  Your order has been received! Our baristas are already preparing your perfect cup.<br /><br />
                  <strong>Keep it up!</strong> We love your energy!"
                </p>
                <div style={{ marginTop: '30px' }}>
                  <button
                    onClick={(e) => e.target.closest('[style*="position: fixed"]').style.display = 'none'}
                    style={{
                      background: '#5a1e0e',
                      color: '#f5d7c5',
                      padding: '12px 40px',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontSize: '16px',
                      fontWeight: 'bold',
                      boxShadow: '0 4px 0 #2a0a0a'
                    }}
                  >
                    Open Coffee Box
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="wrapper">
      <Navbar />


      <div className="payment-page">
        <h2>Checkout</h2>

        <div className="order-summary">
          <h3>Order Summary</h3>
          {cart.map((item, i) => (
            <div key={i} className="order-item">
              <span>{item.name} x {item.quantity}</span>
              <span>Rs.{item.price * item.quantity}</span>
            </div>
          ))}
          <div className="order-total">
            {totalSavings > 0 && (
              <div style={{ color: '#ffb84d', fontSize: '0.9rem', width: '100%', textAlign: 'right', marginBottom: 5 }}>
                Offer Savings: -Rs.{totalSavings}
              </div>
            )}
            <span>Total</span>
            <span>Rs.{total}</span>
          </div>
        </div>

        <div className="delivery-section" style={{ background: '#5a1e0e', borderRadius: 20, padding: 25, marginBottom: 20 }}>
          <h3 style={{ color: '#ffb84d', marginBottom: 15 }}>Delivery Details</h3>
          <div style={{ marginBottom: 15 }}>
            <label style={{ display: 'block', color: '#f5d7c5', marginBottom: 8 }}>Street Address</label>
            <input
              type="text"
              placeholder="Enter your delivery address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              style={{ width: '100%', padding: '12px', borderRadius: 10, border: '1px solid #6b3e16', background: '#3a0f0f', color: 'white' }}
            />
          </div>
        </div>

        <div style={{ background: '#3a0f0f', border: '1px solid #6b3e16', borderRadius: 20, padding: 20, marginBottom: 20 }}>
          <p style={{ color: '#c4a090', fontSize: 12, textAlign: 'center', margin: 0 }}>
            Secured by Razorpay | UPI, Card, Net Banking
          </p>
        </div>

        {error && <div className="auth-error" style={{ marginBottom: 15, color: '#ff6b6b', textAlign: 'center' }}>{error}</div>}

        <button
          className="pay-btn"
          onClick={handlePayment}
          disabled={loading || !address}
        >
          {loading ? 'Processing...' : `Pay Rs.${total} Securely`}
        </button>

        <button className="add-products-btn" style={{ marginTop: 10 }} onClick={() => navigate('/cart')}>
          Back to Cart
        </button>
      </div>
      <Footer />
    </div>
  );
}

