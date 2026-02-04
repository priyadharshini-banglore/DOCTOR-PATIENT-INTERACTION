import React from 'react';
import './Navigation.css';

const Navigation = ({ user, activeTab, setActiveTab, onLogout }) => {
  const navItems = [
    { id: 'home', label: 'Home', icon: '⚡' },
    { id: 'chat', label: 'Clinics', icon: '🩺' },
    { id: 'records', label: 'Vault', icon: '🧬' },
    { id: 'pharmacy', label: 'Pharmacy', icon: '💊' },
    { id: 'emergency', label: 'SOS', icon: '🚨' },

  ];

  return (
    <>
      {/* Desktop Navigation */}
      <nav className="nav-sidebar">
        <div className="nav-brand">
          <div className="brand-container">
            <div className="brand-logo">TH</div>
            <div>
              <h1 className="brand-name">TwinklE</h1>
              <p className="brand-sub">Health Platform</p>
            </div>
          </div>
        </div>

        <div className="nav-items-list">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`nav-btn ${activeTab === item.id ? 'active' : ''}`}
            >
              <span className="btn-icon">{item.icon}</span>
              <span className="btn-label">{item.label}</span>
            </button>
          ))}
        </div>

        <div className="nav-footer">
          <div className="session-card">
            <p className="brand-sub" style={{ marginBottom: '0.75rem' }}>Live Session</p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div className="brand-logo" style={{ width: '2.5rem', height: '2.5rem', fontSize: '1.2rem', background: '#fff' }}>
                👤
              </div>
              <div style={{ overflow: 'hidden' }}>
                <p style={{ margin: 0, fontSize: '12px', fontWeight: '900', color: '#4c0519' }}>
                  {user.name.split(' ')[0]}
                </p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span className="online-dot"></span>
                  <p className="brand-sub" style={{ margin: 0, fontSize: '8px' }}>Authenticated</p>
                </div>
              </div>
            </div>
          </div>
          <button onClick={onLogout} className="logout-btn">
            Terminal Exit
          </button>
        </div>
      </nav>

      {/* Mobile Navigation */}
      <div className="mobile-nav-container">
        <nav className="mobile-pill">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`mobile-btn ${activeTab === item.id ? 'active' : ''}`}
            >
              <span>{item.icon}</span>
            </button>
          ))}
        </nav>
      </div>
    </>
  );
};

export default Navigation;