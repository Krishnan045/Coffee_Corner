import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const PRODUCTS = [
  { name: 'Classic Espresso Shot', id: 'classic-espresso' },
  { name: 'Rich Crema Espresso', id: 'rich-crema' },
  { name: 'Italian Demitasse Espresso', id: 'italian-demitasse' },
  { name: 'Premium Single Espresso', id: 'premium-single' },
  { name: 'Midnight Brew', id: 'midnight-brew' },
  { name: 'Dark Roast Classic', id: 'dark-roast' },
  { name: 'Pure Black Blend', id: 'pure-black' },
  { name: 'Bold Horizon', id: 'bold-horizon' },
  { name: 'Classic Italian Affogato', id: 'classic-affogato' },
  { name: 'Espresso Over Vanilla Bliss', id: 'vanilla-bliss' },
  { name: 'Creamy Coffee Indulgence', id: 'creamy-indulgence' },
  { name: 'Hot & Cold Fusion Dessert', id: 'fusion-dessert' },
  { name: 'Velvet Mark Macchiato', id: 'velvet-mark' },
  { name: 'Golden Foam Macchiato', id: 'golden-foam' },
  { name: 'Signature Italian Macchiato', id: 'signature-italian' },
  { name: 'Bold Touch Macchiato', id: 'bold-touch' },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchVal, setSearchVal] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const filtered = PRODUCTS.filter(p => p.name.toLowerCase().includes(searchVal.toLowerCase()));

  const handleSearch = (id) => {
    setSearchOpen(false);
    setDropdownOpen(false);
    setSearchVal('');
    navigate(`/products?scroll=${id}`);
  };

  const isActive = (path) => location.pathname === path ? 'active' : '';

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/about', label: 'About' },
    { to: '/menu', label: 'Menu' },
    { to: '/products', label: 'Products' },
    { to: '/contact', label: 'Contact' },
  ];

  return (
    <>
      {/* Mobile overlay nav */}
      <div className={`mobile-nav ${mobileOpen ? 'open' : ''}`}>
        <button className="close-btn" onClick={() => setMobileOpen(false)}>✕</button>
        {navLinks.map(l => (
          <Link key={l.to} to={l.to} onClick={() => setMobileOpen(false)}>{l.label}</Link>
        ))}
        {user ? (
          <>
            <span style={{ color: '#ffb84d', fontSize: 18 }}>Hi, {user.name}</span>
            <button onClick={() => { logout(); setMobileOpen(false); navigate('/'); }}
              style={{ background: '#ffa726', border: 'none', padding: '10px 25px', borderRadius: 20, fontWeight: 700, cursor: 'pointer', fontSize: 16 }}>
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" onClick={() => setMobileOpen(false)}>Login</Link>
            <Link to="/register" onClick={() => setMobileOpen(false)}>Register</Link>
          </>
        )}
      </div>

      <header className="navbar">
        <Link to="/" className="logo">☕ Coffee Corner</Link>

        {/* Desktop nav */}
        <nav>
          <ul className="nav-links">
            {navLinks.map(l => (
              <li key={l.to}><Link to={l.to} className={isActive(l.to)}>{l.label}</Link></li>
            ))}
          </ul>
        </nav>

        <div className="nav-right">
          {/* Search */}
          <div className="search-container">
            <button className="search-btn" onClick={() => {
              setSearchOpen(v => !v);
              setDropdownOpen(true);
            }}>🔍</button>
            {searchOpen && (
              <input
                className="search-input"
                type="text"
                placeholder="Search products..."
                value={searchVal}
                onChange={e => { setSearchVal(e.target.value); setDropdownOpen(true); }}
                autoFocus
              />
            )}
            {searchOpen && dropdownOpen && (
              <div className="search-dropdown">
                {(searchVal ? filtered : PRODUCTS).map(p => (
                  <div key={p.id} onClick={() => handleSearch(p.id)}>{p.name}</div>
                ))}
              </div>
            )}
          </div>

          {/* Cart */}
          <Link to="/cart" className="icon-btn" title="Cart">
            🛒{count > 0 && <span style={{ fontSize: 11, background: '#ffa726', color: '#000', borderRadius: '50%', padding: '1px 5px', marginLeft: 3, fontWeight: 700 }}>{count}</span>}
          </Link>

          {/* Auth buttons */}
          {user ? (
            <>
              <span className="nav-user-name">Hi, {user.name.split(' ')[0]}! {user.role === 'admin' && '👑'}</span>
              <button className="nav-logout-btn" onClick={() => { logout(); navigate('/'); }}>Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-auth-btn nav-login-btn">Login</Link>
              <Link to="/register" className="nav-auth-btn nav-register-btn">Register</Link>
            </>
          )}

          {/* Hamburger */}
          <button className="hamburger" id="hamburger" onClick={() => setMobileOpen(true)}>
            <span /><span /><span />
          </button>
        </div>
      </header>
    </>
  );
}
