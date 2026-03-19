import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { authAPI } from '../api';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '' });
  const [otp, setOtp] = useState('');
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirm) {
      return setError('Passwords do not match.');
    }
    if (form.password.length < 6) {
      return setError('Password must be at least 6 characters.');
    }
    setLoading(true);
    try {
      await authAPI.register({
        name: form.name,
        email: form.email,
        phone: form.phone,
        password: form.password,
      });
      setIsOtpSent(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await authAPI.verifyOTP({ email: form.email, otp });
      // Store a flag for the "Special Menu" pop-up in Home
      localStorage.setItem('show_special_promo', 'true');
      navigate('/login', { state: { message: 'Verification successful! Please login.' } });
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid OTP.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="wrapper">
      <Navbar />

      <div className="auth-page">
        <div className="auth-card">
          {!isOtpSent ? (
            <>
              <h2>☕ Create Account</h2>
              <p className="auth-subtitle">Join Coffee Corner today</p>
              {error && <div className="auth-error">{error}</div>}
              <form onSubmit={handleRegister}>
                <input type="text" placeholder="Full Name" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
                <input type="email" placeholder="Email Address" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
                <input type="tel" placeholder="Phone Number" required value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
                <input type="password" placeholder="Password" required value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
                <input type="password" placeholder="Confirm Password" required value={form.confirm} onChange={e => setForm({ ...form, confirm: e.target.value })} />
                <button type="submit" className="auth-submit-btn" disabled={loading}>{loading ? 'Sending OTP...' : 'Register'}</button>
              </form>
              <p className="auth-footer-text">Already have an account? <Link to="/login">Login here</Link></p>
            </>
          ) : (
            <>
              <h2>📧 Verify Email</h2>
              <p className="auth-subtitle">Enter the 6-digit code sent to {form.email}</p>
              {error && <div className="auth-error">{error}</div>}
              <form onSubmit={handleVerifyOtp}>
                <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', marginBottom: '25px' }}>
                  {[0, 1, 2, 3, 4, 5].map((i) => (
                    <input
                      key={i}
                      id={`otp-${i}`}
                      type="text"
                      maxLength="1"
                      placeholder="•"
                      required
                      style={{
                        width: '45px',
                        height: '55px',
                        fontSize: '24px',
                        textAlign: 'center',
                        background: '#3a0f0f',
                        border: 'none',
                        borderBottom: '3px dashed #ffa726',
                        borderRadius: '5px 5px 0 0',
                        color: 'white',
                        outline: 'none',
                        transition: 'all 0.3s'
                      }}
                      value={otp[i] || ''}
                      onChange={(e) => {
                        const val = e.target.value.replace(/\D/g, '');
                        if (val) {
                          const otpArray = otp.split('');
                          otpArray[i] = val;
                          const newOtp = otpArray.join('').slice(0, 6);
                          setOtp(newOtp);
                          if (i < 5) document.getElementById(`otp-${i + 1}`).focus();
                        }
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Backspace' && !otp[i] && i > 0) {
                          document.getElementById(`otp-${i - 1}`).focus();
                        }
                      }}
                      autoComplete="off"
                    />
                  ))}
                </div>
                <button type="submit" className="auth-submit-btn" disabled={loading || otp.length < 6}>
                  {loading ? 'Verifying...' : 'Verify & Continue'}
                </button>
              </form>
              <button className="add-products-btn" style={{ background: 'transparent', color: '#ffa726', marginTop: 10 }} onClick={() => setIsOtpSent(false)}>← Back to Registration</button>
            </>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
}
