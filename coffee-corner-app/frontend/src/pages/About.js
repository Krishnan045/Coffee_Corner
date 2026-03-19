import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export default function About() {
  return (
    <div className="wrapper">
      <Navbar />

      <section className="about-section">
        <div className="about-container">
          <div className="about-image">
            <img src="/images/home/friends2.avif" alt="Friends at Coffee Corner" />
          </div>
          <div className="about-content">
            <h2>ABOUT US</h2>
            <div className="underline"></div>
            <p>
              At Coffee Corner, we believe great coffee is more than just a drink — it's an experience.
              From carefully selected beans to expertly crafted brews, every cup is made with passion and precision.
              Our warm and welcoming space is designed for connection, comfort, and conversation, offering the perfect
              place to relax, recharge, and create meaningful moments. Whether you're meeting friends or enjoying a
              quiet pause, we're here to make every visit memorable.
            </p>
            <br />
            <div className="social-icons">
              <a href="https://www.facebook.com/cafecornermumbai/about/" target="_blank" rel="noreferrer">F</a>
              <a href="https://www.instagram.com/cafecornerrr/" target="_blank" rel="noreferrer">I</a>
              <a href="https://www.youtube.com/@ConnorDoesCoffee" target="_blank" rel="noreferrer">Y</a>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
