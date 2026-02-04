import React, { useState } from 'react';
import { API_BASE_URL } from '../config';
import './Login.css';

const Login = ({ onLogin }) => {
  const [isRegistering, setIsRegistering] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState('patient');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const endpoint = isRegistering
        ? `${API_BASE_URL}/auth/register`
        : `${API_BASE_URL}/auth/login`;

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username,
          password,
          name: isRegistering ? name : undefined,
          role: isRegistering ? role : undefined
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Authentication failed');
      }


      onLogin(data.role, data.name, data.username);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-background"></div>
      <div className="auth-overlay"></div>
      <div className="auth-container">
        <header className="auth-header">
          <div className="auth-logo">TH</div>
          <h1 className="auth-title">TwinklE <span style={{ color: '#f472b6' }}>Hospital</span></h1>
          <p className="auth-tagline">Biometric Access Point</p>
        </header>

        <main className="auth-card">
          <div className="card-accent"></div>
          {error && <div className="error-banner">{error}</div>}

          <form onSubmit={handleAuth}>
            {isRegistering && (
              <div className="form-group">
                <label className="form-label">Legal Full Name</label>
                <input required type="text" className="form-input" value={name} onChange={(e) => setName(e.target.value)} />
              </div>
            )}
            <div className="form-group">
              <label className="form-label">Identity ID</label>
              <input required type="text" className="form-input" value={username} onChange={(e) => setUsername(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Security Token</label>
              <input required type="password" className="form-input" value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>

            {isRegistering && (
              <div className="form-group">
                <label className="form-label">Clinical Designation</label>
                <div className="role-grid">
                  <button type="button" className={`role-btn ${role === 'patient' ? 'active' : ''}`} onClick={() => setRole('patient')}>PATIENT</button>
                  <button type="button" className={`role-btn ${role === 'doctor' ? 'active' : ''}`} onClick={() => setRole('doctor')}>DOCTOR</button>
                </div>
              </div>
            )}

            <button type="submit" className="submit-btn" disabled={loading}>
              {loading ? "Connecting to Database..." : (isRegistering ? "Register Identity" : "Access Hub")}
            </button>
          </form>

          <button className="toggle-btn" onClick={() => setIsRegistering(!isRegistering)}>
            {isRegistering ? "Back to Access" : "Create New Identity"}
          </button>
        </main>
      </div>
    </div>
  );
};

export default Login;