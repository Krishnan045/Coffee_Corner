import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export default function Menu() {
  return (
    <div className="wrapper">
      <Navbar />

      <section className="menu-section">
        <h2>Our Special Coffee</h2>
        <br />
        <h4>Brewed to Perfection, Served with Passion</h4>
        <br />
        <p>
          Our coffee shop menu is crafted to satisfy every coffee lover, from classic favorites to rich specialty blends.
          Enjoy a smooth Caffè Latte with creamy steamed milk, a bold and refreshing Black Coffee for a pure taste experience,
          or indulge in a delicious Coffee Mocha infused with chocolate flavor. We also offer a variety of iced coffees,
          cappuccinos, and seasonal specials made from freshly roasted beans. Each cup is carefully prepared to deliver
          rich aroma, balanced flavor, and the perfect start to your day.
        </p>
      </section>

      <section className="hero">
        <div className="best-selling">
          <h2>Best Selling</h2>
          <br />
          <div className="products">
            <Link to="/products?scroll=classic-espresso" className="card">
              <img src="/images/home/cafe latte.jpg" alt="Espresso" />
              <h4>Espresso</h4>
              <p>Under ₹250</p>
            </Link>
            <Link to="/products?scroll=midnight-brew" className="card">
              <img src="/images/home/black coffee.jpg" alt="Black Coffee" />
              <h4>Black Coffee</h4>
              <p>Upto ₹70</p>
            </Link>
            <Link to="/products?scroll=signature-italian" className="card">
              <img src="/images/Macchiato/mack3.jpg" alt="Macchiato" />
              <h4>Macchiato</h4>
              <p>Upto ₹250</p>
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
