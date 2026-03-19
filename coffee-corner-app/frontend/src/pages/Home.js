import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export default function Home() {
  const [showSpecial, setShowSpecial] = useState(false);

  useEffect(() => {
    const shouldShow = localStorage.getItem('show_special_promo');
    if (shouldShow === 'true') {
      setShowSpecial(true);
      localStorage.removeItem('show_special_promo');
      setTimeout(() => setShowSpecial(false), 6000);
    }
  }, []);

  return (
    <div className="wrapper">
      <Navbar />

      {showSpecial && (
        <div style={{
          position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
          background: 'rgba(0,0,0,0.85)', zIndex: 10000, display: 'flex',
          alignItems: 'center', justifyContent: 'center', animation: 'fadeIn 0.3s'
        }}>
          <div style={{
            background: '#3a0f0f', border: '3px solid #ffa726', borderRadius: 30,
            padding: 40, textAlign: 'center', maxWidth: 450, width: '90%',
            boxShadow: '0 15px 50px rgba(0,0,0,0.6)', animation: 'popIn 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)'
          }}>
            <h2 style={{ color: '#ffa726', fontSize: 32, marginBottom: 15 }}>✨ Today's Special ✨</h2>
            <div style={{ background: '#5a1e0e', padding: 20, borderRadius: 20, marginBottom: 20 }}>
              <p style={{ color: '#f5d7c5', fontSize: 18, marginBottom: 10 }}><strong>BOGO ALERT!</strong></p>
              <p style={{ color: '#ffb84d' }}>Classic Espresso & Midnight Brew</p>
              <p style={{ color: '#fff', fontSize: 24, fontWeight: 'bold', marginTop: 10 }}>BUY 1 GET 1 FREE ☕</p>
            </div>
            <p style={{ color: '#c4a090', fontStyle: 'italic' }}>Dive into the taste of quality...</p>
          </div>
          <style>{`
            @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
            @keyframes popIn { from { transform: scale(0.8); opacity: 0; } to { transform: scale(1); opacity: 1; } }
          `}</style>
        </div>
      )}

      <section className="hero-section">
        <div className="hero-content">
          <span className="sub-title">Best Coffee</span>
          <br /><br />
          <h1>Warm Cups, Warmer <br /> Hearts <span>...</span></h1>
          <p>
            "Coffee with Character"....<br />
            "May the Coffee Be With You"....
          </p>
          <div className="hero-buttons">
            <Link to="/products" className="order-btn">Order Now</Link>
            <Link to="/contact" className="contact-btn">Contact Us</Link>
          </div>
        </div>
        <div className="hero-img">
          <img src="/images/coffee-hero-section.png" alt="Coffee Cup" />
        </div>
      </section>

      <Footer />
    </div>
  );
}
