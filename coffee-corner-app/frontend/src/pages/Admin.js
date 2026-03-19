import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import api from '../api';

export default function Admin() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('users');
  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/admin-login');
      return;
    }
    loadData();
  }, [user, navigate]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [usersRes, ordersRes] = await Promise.all([
        api.get('/admin/users'),
        api.get('/admin/orders'),
      ]);
      setUsers(usersRes.data);
      setOrders(ordersRes.data);
    } catch (err) {
      console.error('Admin data load error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (!user || user.role !== 'admin') return null;

  return (
    <div className="wrapper">
      <Navbar />

      <div className="admin-page">
        <h2>👑 Admin Dashboard</h2>
        <p style={{ color: '#c4a090', marginBottom: 25 }}>Welcome, {user.name}! Manage Coffee Corner here.</p>

        <div style={{ display: 'flex', gap: 20, marginBottom: 25, flexWrap: 'wrap' }}>
          {[
            { label: '👥 Users', val: users.length, color: '#ffa726' },
            { label: '📦 Orders', val: orders.length, color: '#27ae60' },
            { label: '💰 Revenue', val: `₹${orders.filter(o => o.status === 'paid').reduce((s, o) => s + parseFloat(o.total_amount || 0), 0).toFixed(0)}`, color: '#3498db' },
          ].map(stat => (
            <div key={stat.label} style={{ background: '#5a1e0e', borderRadius: 15, padding: '20px 30px', flex: 1, minWidth: 140 }}>
              <div style={{ color: stat.color, fontSize: 28, fontWeight: 700 }}>{stat.val}</div>
              <div style={{ color: '#c4a090', fontSize: 14 }}>{stat.label}</div>
            </div>
          ))}
        </div>

        <div className="admin-tabs">
          <button className={`admin-tab ${tab === 'users' ? 'active' : ''}`} onClick={() => setTab('users')}>👥 Users</button>
          <button className={`admin-tab ${tab === 'orders' ? 'active' : ''}`} onClick={() => setTab('orders')}>📦 Orders</button>
        </div>

        {loading && <p style={{ color: '#c4a090' }}>Loading...</p>}

        {tab === 'users' && !loading && (
          <div style={{ overflowX: 'auto' }}>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>ID</th><th>Name</th><th>Email</th><th>Phone</th><th>Role</th><th>Joined</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id}>
                    <td>#{u.id}</td>
                    <td>{u.name}</td>
                    <td>{u.email}</td>
                    <td>{u.phone || '-'}</td>
                    <td><span style={{ color: u.role === 'admin' ? '#ffa726' : '#27ae60' }}>{u.role}</span></td>
                    <td>{new Date(u.created_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'orders' && !loading && (
          <div style={{ overflowX: 'auto' }}>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order #</th><th>Customer</th><th>Email</th><th>Amount</th><th>Status</th><th>Date</th>
                </tr>
              </thead>
              <tbody>
                {orders.map(o => (
                  <tr key={o.id}>
                    <td>#{o.id}</td>
                    <td>{o.user_name}</td>
                    <td>{o.user_email}</td>
                    <td>₹{o.total_amount}</td>
                    <td>
                      <span style={{
                        color: o.status === 'paid' ? '#27ae60' : o.status === 'failed' ? '#e74c3c' : '#ffa726',
                        fontWeight: 600
                      }}>{o.status}</span>
                    </td>
                    <td>{new Date(o.created_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}
