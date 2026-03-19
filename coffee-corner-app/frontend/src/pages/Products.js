import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useCart } from '../context/CartContext';

const CATEGORIES = [
  {
    title: 'Espresso Coffee',
    items: [
      { id: 'classic-espresso', img: '/images/Espresso/esperroso.jpg', name: 'Classic Espresso Shot', desc: 'Strong and bold classic coffee shot.', price: 120, range: '₹120 – ₹180', offer: { name: 'Express Espresso BOGO', type: 'BOGO' } },
      { id: 'rich-crema', img: '/images/Espresso/esperroso1.png', name: 'Rich Crema Espresso', desc: 'Perfect balance of coffee.', price: 150, range: '₹120 – ₹180' },
      { id: 'italian-demitasse', img: '/images/Espresso/esperroso2.png', name: 'Italian Demitasse Espresso', desc: 'Smooth milk blended rich espresso.', price: 165, range: '₹120 – ₹180' },
      { id: 'premium-single', img: '/images/Espresso/esperroso3.png', name: 'Premium Single Espresso', desc: 'Strong and bold classic coffee shot.', price: 180, range: '₹120 – ₹180' },
    ]
  },
  {
    title: 'Black Coffee',
    items: [
      { id: 'midnight-brew', img: '/images/black coffee/blackcoffee.jpg', name: 'Midnight Brew', desc: 'Pure coffee. No compromises.', price: 70, range: '₹70 – ₹120', offer: { name: 'Midnight Magic BOGO', type: 'BOGO' } },
      { id: 'dark-roast', img: '/images/black coffee/blackcoffee1.jpg', name: 'Dark Roast Classic', desc: 'Bold, dark, and unapologetic.', price: 85, range: '₹70 – ₹120' },
      { id: 'pure-black', img: '/images/black coffee/blackcoffee2.jpg', name: 'Pure Black Blend', desc: 'Strength in every sip.', price: 99, range: '₹70 – ₹120' },
      { id: 'bold-horizon', img: '/images/black coffee/blackcoffee3.jpg', name: 'Bold Horizon', desc: 'Wake up to real coffee.', price: 120, range: '₹70 – ₹120' },
    ]
  },
  {
    title: 'Affogato',
    items: [
      { id: 'classic-affogato', img: '/images/Caffe latte/affagota/affagoto.jpg', name: 'Classic Italian Affogato', desc: 'Bold flavor, timeless tradition.', price: 250, range: '₹250 – ₹400', offer: { name: 'DoubleShot Delight', type: 'B2G1' } },
      { id: 'vanilla-bliss', img: '/images/Caffe latte/affagota/affagoto1.jpg', name: 'Espresso Over Vanilla Bliss', desc: 'Intense taste, instant energy.', price: 299, range: '₹250 – ₹400' },
      { id: 'creamy-indulgence', img: '/images/Caffe latte/affagota/affagoto2.jpg', name: 'Creamy Coffee Indulgence', desc: 'Rich aroma, bold character.', price: 349, range: '₹250 – ₹400' },
      { id: 'fusion-dessert', img: '/images/Caffe latte/affagota/affagoto3.jpg', name: 'Hot & Cold Fusion Dessert', desc: 'Deep, dark, and delicious.', price: 399, range: '₹250 – ₹400' },
    ]
  },
  {
    title: 'Macchiato',
    items: [
      { id: 'velvet-mark', img: '/images/Macchiato/mack1.jpg', name: 'Velvet Mark Macchiato', desc: 'Strong core, soft finish.', price: 149, range: '₹140 – ₹220' },
      { id: 'golden-foam', img: '/images/Macchiato/mack2.jpg', name: 'Golden Foam Macchiato', desc: 'Small cup, refined taste.', price: 169, range: '₹140 – ₹220' },
      { id: 'signature-italian', img: '/images/Macchiato/mack3.jpg', name: 'Signature Italian Macchiato', desc: 'Intensity with a smooth touch.', price: 189, range: '₹140 – ₹220', offer: { name: 'Signature Sensation BOGO', type: 'BOGO' } },
      { id: 'bold-touch', img: '/images/Macchiato/macchiato4.jpg', name: 'Bold Touch Macchiato', desc: 'Rich espresso, lightly kissed.', price: 219, range: '₹140 – ₹220' },
    ]
  },
];

export default function Products() {
  const { addToCart } = useCart();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [modal, setModal] = useState(false);
  const [highlightId, setHighlightId] = useState(null);

  useEffect(() => {
    const scrollId = searchParams.get('scroll');
    if (scrollId) {
      setHighlightId(scrollId);
      setTimeout(() => {
        const el = document.getElementById(scrollId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        setTimeout(() => setHighlightId(null), 3000);
      }, 300);
    }
  }, [searchParams]);

  const handleOrder = (item) => {
    addToCart({ name: item.name, price: item.price, image: item.img });
    setModal(true);
  };

  return (
    <div className="wrapper">
      <Navbar />

      {CATEGORIES.map(cat => (
        <div className="menubar" key={cat.title}>
          <h1>{cat.title}</h1>
          <br /><br />
          <div className="menu-container">
            {cat.items.map(item => (
              <div
                key={item.id}
                id={item.id}
                className={`menu-card ${highlightId === item.id ? 'highlight-product' : ''}`}
                style={{ position: 'relative' }}
              >
                {item.offer && (
                  <div className="offer-badge" style={{
                    position: 'absolute', top: 10, right: 10, background: '#ffb84d',
                    color: '#3a0f0f', padding: '5px 10px', borderRadius: 15,
                    fontSize: '0.8rem', fontWeight: 'bold', zIndex: 1,
                    boxShadow: '0 2px 5px rgba(0,0,0,0.3)'
                  }}>
                    {item.offer.name}
                  </div>
                )}
                <img src={item.img} alt={item.name} />
                <h3>{item.name}</h3>
                <p>{item.desc}</p>
                <span>{item.range}</span>
                <button className="order-btn" onClick={() => handleOrder(item)}>Order Now</button>
              </div>
            ))}
          </div>
        </div>
      ))}

      {/* Cart Modal */}
      <div className={`cart-modal ${modal ? 'open' : ''}`}>
        <div className="cart-modal-content">
          <h2>Item Added to Cart</h2>
          <p>Your coffee has been added successfully.</p>
          <div className="modal-buttons">
            <button onClick={() => { setModal(false); navigate('/cart'); }}>Go to Cart</button>
            <button onClick={() => setModal(false)}>Close</button>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
