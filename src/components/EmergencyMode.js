import React, { useState } from 'react';
import './EmergencyMode.css';

const EmergencyMode = ({ user }) => {
  const [active, setActive] = useState(false);

  const protocolItems = [
    { icon: '📍', text: 'Live Geo-Coordinates Pushed' },
    { icon: '🏥', text: 'Nearest Trauma Hub Alerted' },
    { icon: '🧬', text: 'Bio-Vault Unlocked for Responders' }
  ];

  return (
    <div className="emergency-container">
      {!active ? (
        <div className="sos-trigger-section">
          <div className="sos-button-wrapper">
            <div className="sos-ping-effect"></div>
            <button 
              onClick={() => setActive(true)}
              className="sos-main-button"
            >
              <span style={{ fontSize: '4.5rem', marginBottom: '0.5rem' }}>🚨</span>
              <span className="sos-text-lg">SOS</span>
              <span style={{ fontSize: '10px', fontWeight: '900', opacity: '0.6', textTransform: 'uppercase', letterSpacing: '0.4em', marginTop: '0.5rem' }}>
                Trigger Protocol
              </span>
            </button>
          </div>
          
          <div className="protocol-card">
            <h3 style={{ fontWeight: '900', color: '#4c0519', marginBottom: '2rem', textTransform: 'uppercase', letterSpacing: '0.4em', fontSize: '12px' }}>
              Clinical Rapid Response Active
            </h3>
            <ul className="protocol-list">
              {protocolItems.map((item, i) => (
                <li key={i} className="protocol-item">
                  <span style={{ fontSize: '1.5rem' }}>{item.icon}</span>
                  <span style={{ fontSize: '12px', fontWeight: '900', color: '#831843', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                    {item.text}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : (
        <div className="active-sos-overlay">
          <h2 style={{ fontSize: '3.75rem', fontWeight: '900', marginBottom: '1.5rem', letterSpacing: '-0.05em', fontStyle: 'italic' }}>
            ACTIVE SOS
          </h2>
          <p style={{ color: '#ffe4e6', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.4em', fontSize: '10px', marginBottom: '3rem' }}>
            Responder ID: TW-992 Dispatching
          </p>
          
          <div style={{ maxWidth: '24rem', margin: '0 auto' }}>
            <div className="progress-box">
              <p style={{ fontSize: '11px', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '0.2em', marginBottom: '1.5rem', opacity: '0.8', fontStyle: 'italic' }}>
                Intervention Progress
              </p>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '1rem' }}>
                <span style={{ fontSize: '1.125rem', fontWeight: '900', textTransform: 'uppercase', fontStyle: 'italic' }}>Dispatch</span>
                <span style={{ fontSize: '2.25rem', fontWeight: '900', fontVariantNumeric: 'tabular-nums' }}>04:22</span>
              </div>
              <div className="progress-track">
                <div className="progress-bar"></div>
              </div>
            </div>
            
            <button 
              onClick={() => setActive(false)}
              className="dismiss-sos-btn"
            >
              Dismiss SOS
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmergencyMode;