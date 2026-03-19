import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export default function Cart() {
  const { cart, removeFromCart, changeQty, total, totalSavings } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const getOfferName = (name) => {
    const offers = {
      'Classic Espresso Shot': 'Express Espresso BOGO',
      'Midnight Brew': 'Midnight Magic BOGO',
      'Classic Italian Affogato': 'DoubleShot Delight',
      'Signature Italian Macchiato': 'Signature Sensation BOGO'
    };
    return offers[name];
  };

  const handleCheckout = () => {
    if (!user) {
      navigate('/login', { state: { from: '/cart' } });
      return;
    }
    navigate('/payment');
  };

  return (
    <div className="wrapper">
      <Navbar />

      <h2 className="cart-page-header">☕ Your Coffee Cart</h2>

      <div className="cart-page-container">
        {cart.length === 0 ? (
          <p style={{ color: '#c4a090', textAlign: 'center', padding: '30px 0' }}>Your cart is empty.</p>
        ) : (
          <>
            <div id="cartItems">
              {cart.map((item, index) => (
                <div key={index} className="cart-item">
                  <img
                    src={item.image}
                    className="cart-img"
                    alt={item.name}
                    onError={e => e.target.src = '/images/coffee-hero-section.png'}
                  />
                  <div className="cart-details">
                    <h4>{item.name}</h4>
                    {getOfferName(item.name) && (
                      <p style={{ color: '#ffb84d', fontWeight: 'bold', fontSize: '0.8rem' }}>
                        ✨ {getOfferName(item.name)} Applied!
                      </p>
                    )}
                    <p>₹{item.price} × {item.quantity}</p>
                    <button className="qty-btn" onClick={() => changeQty(index, -1)}>-</button>
                    <button className="qty-btn" onClick={() => changeQty(index, 1)}>+</button>
                  </div>
                  <button className="remove-btn" onClick={() => removeFromCart(index)}>Remove</button>
                </div>
              ))}
            </div>
            <div className="total-section">
              {totalSavings > 0 && (
                <div style={{ color: '#ffb84d', fontSize: '1rem', marginBottom: '5px' }}>
                  Savings: -₹{totalSavings}
                </div>
              )}
              Total: ₹{total}
            </div>
          </>
        )}

        <button className="add-products-btn" onClick={() => navigate('/products')}>
          Add Products +
        </button>

        {cart.length > 0 && (
          <button className="checkout-btn" onClick={handleCheckout}>
            Proceed to Checkout
          </button>
        )}
      </div>

      <Footer />
    </div>
  );
}
