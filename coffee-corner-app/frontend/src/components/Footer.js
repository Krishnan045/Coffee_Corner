import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-col">
          <h3>Quick Links</h3>
          <ul>
            <li><Link to="/">Home</Link></li>
            <li><Link to="/about">About</Link></li>
            <li><Link to="/menu">Menu</Link></li>
            <li><Link to="/products">Products</Link></li>
            <li><Link to="/contact">Contact</Link></li>
          </ul>
        </div>
        <div className="footer-col">
          <h3>CAFE CORNER</h3>
          <p>Address: No.147/383A, Second Floor, Pappanchatram,<br />Nazrathepettai, Chennai-600123, Tamil Nadu, India.</p>
          <p>Phone: +91 8610656424</p>
          <p>Email: coffee@2302gmail.com</p>
        </div>
        <div className="footer-col">
          <h3>Social Media</h3>
          <ul className="social">
            <li><a href="https://www.facebook.com/cafecornermumbai/about/" target="_blank" rel="noreferrer">Facebook</a></li>
            <li><a href="https://www.instagram.com/cafecornerrr/" target="_blank" rel="noreferrer">Instagram</a></li>
            <li><a href="https://www.youtube.com/@ConnorDoesCoffee" target="_blank" rel="noreferrer">Youtube</a></li>
          </ul>
        </div>
      </div>
      <div className="copyright">Copyright © 2026 Fssai. All Rights Reserved.</div>
    </footer>
  );
}
