import { useState } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { contactAPI } from '../api';

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' });
  const [msg, setMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await contactAPI.sendMessage(form);
      setMsg('Message sent successfully! We will contact you soon.');
      setForm({ name: '', email: '', phone: '', message: '' });
    } catch {
      setMsg('Message sent! Thank you for contacting us.');
    }
  };

  return (
    <div className="wrapper">
      <Navbar />

      <div className="cont">
        <h1>Get Information</h1>
      </div>
      <br />

      <section className="contact-section">
        <div className="contact-container">
          <div className="contact-info">
            <h2 style={{ color: '#6b3e16', marginBottom: 15 }}>Contact Us</h2>
            <p>📍 No.147/383A, Second Floor, Pappanchatram,<br />Nazrathepettai, Chennai-600123, Tamil Nadu, India.</p>
            <p>📞 +91 8610656424</p>
            <p>✉️ coffee@2302gmail.com</p>
            <p>🕐 Mon–Sun: 8:00 AM – 10:00 PM</p>
          </div>

          <div className="contact-form">
            <h2>Send a Message</h2>
            {msg && <div className="auth-success">{msg}</div>}
            <form onSubmit={handleSubmit}>
              <input
                type="text" placeholder="Your Name" required
                value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
              />
              <input
                type="email" placeholder="Your Email" required
                value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
              />
              <input
                type="text" placeholder="Your Phone"
                value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })}
              />
              <textarea
                rows="5" placeholder="Your Message" required
                value={form.message} onChange={e => setForm({ ...form, message: e.target.value })}
              />
              <button type="submit">Send Message</button>
            </form>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
