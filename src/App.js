import React, { useState, useEffect } from 'react';
import Dashboard from './components/Dashboard';
import Auth from './components/Login';
import Navigation from './components/Navigation';
import './App.css';

const App = () => {
  const [user, setUser] = useState(undefined);
  const [activeTab, setActiveTab] = useState('home');

  useEffect(() => {
    if (typeof process === 'undefined') {
      window.process = { env: { API_KEY: '' } };
    }

    const verifySession = () => {
      try {
        const saved = localStorage.getItem('hb_current_session');

        if (!saved || saved === "undefined" || saved === "null") {
          setUser(null);
          return;
        }

        const parsedUser = JSON.parse(saved);

        // Fix: Rely on the session object presence rather than a local user list that isn't synced with MongoDB
        if (parsedUser.username && parsedUser.role && parsedUser.name) {
          setUser(parsedUser);
        } else {
          localStorage.removeItem('hb_current_session');
          setUser(null);
        }
      } catch (e) {
        console.error("Session Verification Error:", e);
        setUser(null);
      }
    };


    const timer = setTimeout(verifySession, 800);
    return () => clearTimeout(timer);
  }, []);

  const handleLogin = (role, name, username) => {
    const newUser = { role, name, username };
    localStorage.setItem('hb_current_session', JSON.stringify(newUser));
    setUser(newUser);
  };

  const handleLogout = () => {
    localStorage.removeItem('hb_current_session');
    setUser(null);
    setActiveTab('home');
  };

  if (user === undefined) {
    return (
      <div className="loading-screen">
        <div className="loader-container">
          <div className="spinner"></div>
          <div className="loader-text">TH</div>
        </div>
        <div className="loading-text-group">
          <h2 className="init-title">Initializing Portal</h2>
          <p className="init-subtitle">Verifying Clinical Handshake...</p>
        </div>
      </div>
    );
  }


  if (user === null) {
    return <Auth onLogin={handleLogin} />;
  }


  return (
    <div className="app-viewport">
      {/* Background Decorative Elements */}
      <div className="bg-blobs">
        <div className="blob-1"></div>
        <div className="blob-2"></div>
      </div>

      <div className="main-wrapper">
        <Navigation
          user={user}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          onLogout={handleLogout}
        />

        <main className="content-container">
          <Dashboard user={user} activeTab={activeTab} />
        </main>
      </div>
    </div>
  );
};

export default App;