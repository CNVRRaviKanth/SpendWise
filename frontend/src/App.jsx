import { BrowserRouter as Router, Routes, Route, Link, useLocation, Navigate, useNavigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import { NotificationProvider, NotificationContext } from './context/NotificationContext';
import { LayoutDashboard, Receipt, MessageSquare, PieChart, Users, Home, LogOut, Bell, X } from 'lucide-react';
import { useState, useContext } from 'react';

import Landing from './pages/Landing';
import Dashboard from './pages/Dashboard';
import Expenses from './pages/Expenses';
import AIAdvisor from './pages/AIAdvisor';
import Login from './pages/Login';
import Register from './pages/Register';
import Debts from './pages/Debts';

const Sidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { token, logout } = useContext(AuthContext);
  const { unreadCount, notifications, markAsRead } = useContext(NotificationContext);
  const [showNotifications, setShowNotifications] = useState(false);
  const isActive = (path) => location.pathname === path ? 'active' : '';

  // Hide sidebar on login and register pages, or if not logged in
  if (!token || location.pathname === '/login' || location.pathname === '/register') {
    return null;
  }

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="sidebar">
      <Link to="/" className="sidebar-logo">
        <img src="/logo.png" alt="SpendWise Logo" style={{ height: '32px', width: 'auto', marginRight: '8px' }} />
        Spend<span>Wise</span>
      </Link>
      <div className="nav-links" style={{ flex: 1 }}>
        <Link to="/" className={`nav-link ${isActive('/')}`}>
          <Home size={20} />
          Home
        </Link>
        <Link to="/dashboard" className={`nav-link ${isActive('/dashboard')}`}>
          <LayoutDashboard size={20} />
          Dashboard
        </Link>
        <Link to="/expenses" className={`nav-link ${isActive('/expenses')}`}>
          <Receipt size={20} />
          Expenses
        </Link>
        <Link to="/debts" className={`nav-link ${isActive('/debts')}`}>
          <Users size={20} />
          Debts & IOUs
        </Link>
        <Link to="/advisor" className={`nav-link ${isActive('/advisor')}`}>
          <MessageSquare size={20} />
          AI Advisor
        </Link>
        
        <div style={{ position: 'relative', marginTop: 'auto' }}>
          <button 
            className="nav-link" 
            onClick={() => setShowNotifications(!showNotifications)}
            style={{ width: '100%', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left' }}
          >
            <div style={{ position: 'relative' }}>
              <Bell size={20} />
              {unreadCount > 0 && (
                <span style={{
                  position: 'absolute',
                  top: '-8px',
                  right: '-8px',
                  background: 'var(--negative)',
                  color: 'white',
                  borderRadius: '50%',
                  width: '18px',
                  height: '18px',
                  fontSize: '10px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 'bold'
                }}>
                  {unreadCount}
                </span>
              )}
            </div>
            Notifications
          </button>

          {showNotifications && (
            <div style={{
              position: 'absolute',
              bottom: '100%',
              left: '10px',
              width: '280px',
              background: 'white',
              borderRadius: '12px',
              boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
              padding: '1rem',
              zIndex: 1000,
              border: '1px solid #eee',
              maxHeight: '400px',
              overflowY: 'auto'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <h4 style={{ margin: 0 }}>Notifications</h4>
                <button onClick={() => setShowNotifications(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                  <X size={16} />
                </button>
              </div>
              {notifications.length === 0 ? (
                <p style={{ fontSize: '0.875rem', color: '#666' }}>No notifications yet.</p>
              ) : (
                notifications.map(n => (
                  <div 
                    key={n.id} 
                    onClick={() => markAsRead(n.id)}
                    style={{
                      padding: '0.75rem',
                      borderRadius: '8px',
                      marginBottom: '0.5rem',
                      background: n.is_read ? 'transparent' : 'rgba(75, 46, 131, 0.05)',
                      borderLeft: `4px solid ${n.type === 'danger' ? 'var(--negative)' : n.type === 'warning' ? '#f2b10f' : 'var(--primary)'}`,
                      cursor: 'pointer'
                    }}
                  >
                    <div style={{ fontWeight: 'bold', fontSize: '0.875rem', marginBottom: '0.25rem' }}>{n.title}</div>
                    <div style={{ fontSize: '0.75rem', color: '#555' }}>{n.message}</div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
      <div>
        <button onClick={handleLogout} className="nav-link" style={{ width: '100%', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', color: 'var(--negative)' }}>
          <LogOut size={20} />
          Logout
        </button>
      </div>
    </div>
  );
};

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { token } = useContext(AuthContext);
  if (!token) {
    return <Navigate to="/login" />;
  }
  return children;
};

function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <Router>
          <div className="app-container">
            <Sidebar />
            <main className="main-content" style={{ padding: 0 }}>
              <Routes>
                <Route path="/" element={<Landing />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                
                {/* Protected Routes */}
                <Route path="/dashboard" element={<ProtectedRoute><div style={{padding:'2rem'}}><Dashboard /></div></ProtectedRoute>} />
                <Route path="/expenses" element={<ProtectedRoute><div style={{padding:'2rem'}}><Expenses /></div></ProtectedRoute>} />
                <Route path="/debts" element={<ProtectedRoute><Debts /></ProtectedRoute>} />
                <Route path="/advisor" element={<ProtectedRoute><div style={{padding:'2rem'}}><AIAdvisor /></div></ProtectedRoute>} />
              </Routes>
            </main>
          </div>
        </Router>
      </NotificationProvider>
    </AuthProvider>
  );
}

export default App;
