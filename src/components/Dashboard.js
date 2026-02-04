import React from 'react';
import HealthHome from './HealthHome';
import ChatSystem from './ChatSystem';
import RecordsVault from './RecordsVault';
import PharmacyLink from './PharmacyLink';
import EmergencyMode from './EmergencyMode';
import HealthTimeline from './HealthTimeline';
import './Dashboard.css';

/**
 * Dashboard Component
 * @param {Object} props
 * @param {Object} props.user - User identity object
 * @param {string} props.activeTab - Currently selected navigation key
 */
const Dashboard = ({ user, activeTab }) => {

  const renderContent = () => {

    switch (activeTab) {
      case 'home':
        return <HealthHome user={user} />;
      case 'chat':
        return <ChatSystem user={user} />;
      case 'records':
        return <RecordsVault user={user} />;
      case 'pharmacy':
        return <PharmacyLink user={user} />;
      case 'HealthTimeline':
        return <HealthTimeline user={user} />;
      case 'emergency':
        return <EmergencyMode user={user} />;
      default:
        return <HealthHome user={user} />;
    }
  };

  try {
    const content = renderContent();

    return (
      <div className="dashboard-wrapper">
        {content}
      </div>
    );
  } catch (err) {
    console.error("Dashboard Render Error:", err);

    return (
      <div className="error-container">
        <p className="error-text">Failed to load {activeTab} module.</p>
        <button
          onClick={() => window.location.reload()}
          className="reload-btn"
        >
          Reload Application
        </button>
      </div>
    );
  }
};

export default Dashboard;