import React, { useState } from 'react';
import './PharmacyLink.css';

const PharmacyLink = ({ user }) => {
  const [prescriptions, setPrescriptions] = useState([
    {
      id: 'RX-9921',
      doctor: 'Dr. Sarah Smith',
      date: 'Today',
      status: 'pending',
      items: [
        { name: 'Amoxicillin', dosage: '500mg', qty: '10 Tabs' },
        { name: 'Paracetamol', dosage: '650mg', qty: '15 Tabs' }
      ]
    }
  ]);

  const [activeOrder, setActiveOrder] = useState(null);
  const [isOrdering, setIsOrdering] = useState(false);

  const handleOrder = (rx) => {
    setIsOrdering(true);
    setTimeout(() => {
      setPrescriptions(prev => 
        prev.map(p => p.id === rx.id ? { ...p, status: 'ordered' } : p)
      );
      setActiveOrder({
        id: 'ORD-' + Math.floor(Math.random() * 9000),
        items: rx.items.map(i => i.name),
        status: 'packing',
        eta: '45 mins',
        total: '$24.50'
      });
      setIsOrdering(false);
    }, 1500);
  };

  return (
    <div className="pharmacy-container">
      <header className="pharmacy-header">
        <h2>Smart Pharmacy</h2>
        <p>Prescription-to-Doorstep Delivery</p>
      </header>

      <div className="pharmacy-layout-grid">
        {/* Left Column: Digital Prescriptions */}
        <div className="rx-vault">
          <span className="section-label">Digital Prescriptions</span>
          
          <div className="rx-list">
            {prescriptions.map(rx => (
              <div 
                key={rx.id} 
                className={`rx-card ${rx.status === 'ordered' ? 'status-ordered' : 'status-pending'}`}
              >
                <div className="rx-card-header">
                  <div>
                    <span className="rx-ref-tag">Ref: {rx.id}</span>
                    <h4 className="rx-doctor-name">Prescribed by {rx.doctor}</h4>
                  </div>
                  <p className="med-meta" style={{fontSize: '11px'}}>{rx.date}</p>
                </div>
                
                <div className="meds-grid">
                  {rx.items.map((item, i) => (
                    <div key={i} className="med-item">
                      <span style={{fontSize: '20px'}}>💊</span>
                      <div className="med-item-info">
                        <p className="med-title">{item.name}</p>
                        <p className="med-meta">{item.dosage} • {item.qty}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {rx.status === 'pending' ? (
                  <button 
                    onClick={() => handleOrder(rx)}
                    disabled={isOrdering}
                    className="order-now-btn"
                  >
                    {isOrdering ? 'Processing...' : 'ORDER FOR HOME DELIVERY'}
                    {!isOrdering && <span style={{fontSize: '20px'}}>🚀</span>}
                  </button>
                ) : (
                  <div style={{
                    textAlign: 'center', 
                    color: '#10b981', 
                    fontSize: '10px', 
                    fontWeight: 900, 
                    textTransform: 'uppercase',
                    letterSpacing: '0.1em'
                  }}>
                    ✓ Order Dispatched
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

    
        <div style={{display: 'flex', flexDirection: 'column', gap: '1.5rem'}}>
          {activeOrder ? (
            <div className="tracking-pane">
              <div className="truck-icon-bg">🚚</div>
              
              <div style={{position: 'relative', zIndex: 10}}>
                <h3 style={{fontSize: '1.25rem', fontWeight: 900, margin: '0 0 5px 0'}}>Live Tracking</h3>
                <p style={{fontSize: '10px', fontWeight: 900, color: '#60a5fa', textTransform: 'uppercase', letterSpacing: '0.1em', margin: 0}}>
                  Order {activeOrder.id}
                </p>
                
                <div className="tracking-steps">
                  <div className="step-row">
                    <div className="step-indicator complete"></div>
                    <div>
                      <p style={{fontSize: '12px', fontWeight: 900, margin: 0}}>Pharmacist Verified</p>
                      <p style={{fontSize: '9px', fontWeight: 700, color: '#94a3b8', margin: 0}}>12:45 PM</p>
                    </div>
                  </div>
                  <div className="step-row">
                    <div className={`step-indicator ${activeOrder.status === 'packing' ? 'pulse' : 'complete'}`}></div>
                    <div>
                      <p style={{fontSize: '12px', fontWeight: 900, margin: 0}}>Packing Medicines</p>
                      <p style={{fontSize: '9px', fontWeight: 700, color: '#94a3b8', margin: 0}}>In Progress</p>
                    </div>
                  </div>
                  <div className="step-row">
                    <div className="step-indicator"></div>
                    <div>
                      <p style={{fontSize: '12px', fontWeight: 900, margin: 0, color: '#64748b'}}>Out for Delivery</p>
                    </div>
                  </div>
                </div>

                <div className="eta-container">
                  <div>
                    <span className="eta-label">Arriving In</span>
                    <p className="eta-value">{activeOrder.eta}</p>
                  </div>
                  <button style={{
                    backgroundColor: 'rgba(255,255,255,0.1)', 
                    color: 'white', 
                    border: 'none', 
                    padding: '8px 16px', 
                    borderRadius: '12px',
                    fontSize: '10px',
                    fontWeight: 900,
                    cursor: 'pointer'
                  }}>CALL RIDER</button>
                </div>
              </div>
            </div>
          ) : (
            <div className="empty-order-state">
              <div style={{fontSize: '40px', marginBottom: '1rem'}}>📦</div>
              <p style={{fontSize: '10px', fontWeight: 900, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.1em'}}>
                No Active Orders
              </p>
            </div>
          )}

          {/* Support Widget */}
          <div style={{
            background: 'linear-gradient(to bottom right, #4f46e5, #7c3aed)',
            padding: '2rem',
            borderRadius: '2.5rem',
            color: 'white'
          }}>
            <h4 style={{fontSize: '1.125rem', fontWeight: 900, margin: '0 0 10px 0'}}>Pharmacy Support</h4>
            <p style={{fontSize: '12px', fontWeight: 700, opacity: 0.8, marginBottom: '1.5rem'}}>
              Speak with a pharmacist regarding your dosage or interactions.
            </p>
            <button style={{
              width: '100%',
              backgroundColor: 'rgba(255,255,255,0.2)',
              color: 'white',
              border: 'none',
              padding: '1rem',
              borderRadius: '1.25rem',
              fontWeight: 900,
              fontSize: '10px',
              textTransform: 'uppercase',
              letterSpacing: '0.1em',
              cursor: 'pointer'
            }}>Open Secure Chat</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PharmacyLink;