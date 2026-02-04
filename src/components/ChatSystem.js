import React, { useState, useEffect, useRef } from 'react';
import './ChatSystem.css';

const ChatSystem = ({ user }) => {
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [isCalling, setIsCalling] = useState(null);
  const [isMuted, setIsMuted] = useState(false);
  const [selectedPatientId, setSelectedPatientId] = useState(null);
  
  const scrollRef = useRef(null);
  const videoRef = useRef(null);

  const STORAGE_KEY = 'twinkle_clinical_v6_broadcast';

  const syncFromStorage = () => {
    const data = localStorage.getItem(STORAGE_KEY);
    if (data) {
      try { setMessages(JSON.parse(data)); } catch (e) { console.error(e); }
    }
  };

  useEffect(() => {
    syncFromStorage();
    window.addEventListener('storage', syncFromStorage);
    window.addEventListener('twinkle_chat_update', syncFromStorage);
    return () => {
      window.removeEventListener('storage', syncFromStorage);
      window.removeEventListener('twinkle_chat_update', syncFromStorage);
    };
  }, []);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, selectedPatientId]);

  const handleSendMessage = () => {
    if (!inputText.trim()) return;
    const newMessage = {
      id: `msg_${Date.now()}`,
      senderId: user.username,
      senderName: user.name,
      recipientId: user.role === 'doctor' ? selectedPatientId : 'doctor',
      text: inputText.trim(),
      timestamp: new Date().toISOString(),
      senderRole: user.role
    };
    const updated = [...messages, newMessage];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    setMessages(updated);
    window.dispatchEvent(new Event('twinkle_chat_update'));
    setInputText('');
  };

  const startCall = async (type) => {
    setIsCalling(type);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: type === 'video', 
        audio: true 
      });
      setTimeout(() => {
        if (videoRef.current) videoRef.current.srcObject = stream;
      }, 300);
    } catch (err) {
      alert("Camera/Mic access denied.");
      setIsCalling(null);
    }
  };

  const endCall = () => {
    if (videoRef.current?.srcObject) {
      videoRef.current.srcObject.getTracks().forEach(track => track.stop());
    }
    setIsCalling(null);
  };

  const isPatient = user.role === 'patient';
  
  // Get unique patient list for doctor sidebar
  const patients = Array.from(new Set(messages.filter(m => m.senderRole === 'patient').map(m => m.senderId)))
    .map(id => {
      const msg = messages.find(m => m.senderId === id);
      return { id, name: msg ? msg.senderName : id };
    });

  const activeConversation = isPatient 
    ? messages.filter(m => m.senderId === user.username || m.recipientId === user.username)
    : messages.filter(m => m.senderId === selectedPatientId || m.recipientId === selectedPatientId);

  return (
    <div className={`chat-viewport ${!isPatient ? 'doctor-clinic-layout' : ''}`}>
      
      {/* 1. LARGE SCREEN CALL INTERFACE */}
      {isCalling && (
        <div className="pip-call-overlay big-screen">
          <div className="pip-call-card">
            <div className="pip-header">
              <div className="live-status"><span className="live-dot"></span> LIVE</div>
              <div className="call-participant">{isPatient ? 'Dr. Sarah Smith' : selectedPatientId}</div>
            </div>
            
            <div className="pip-media-large">
              {isCalling === 'video' ? (
                <video ref={videoRef} autoPlay playsInline className="full-video-element" />
              ) : (
                <div className="voice-active-ui">
                  <div className="voice-waves"><span></span><span></span><span></span></div>
                  <p>Audio Consultation Active</p>
                </div>
              )}
            </div>

            <div className="pip-controls-footer">
              <button onClick={() => setIsMuted(!isMuted)} className={`pip-action-btn ${isMuted ? 'is-muted' : ''}`}>
                {isMuted ? '🔇' : '🎤'}
              </button>
              <button onClick={endCall} className="pip-action-btn end-call">🔚 END SESSION</button>
            </div>
          </div>
        </div>
      )}

      {/* 2. SIDEBAR */}
      {!isPatient && (
        <div className="clinic-sidebar">
          <div className="sidebar-title">PATIENT ROSTER</div>
          <div className="sidebar-scroll">
            {patients.map(p => (
              <div key={p.id} className={`sidebar-item ${selectedPatientId === p.id ? 'active' : ''}`} onClick={() => setSelectedPatientId(p.id)}>
                <div className="avatar-pt">{p.name.charAt(0)}</div>
                <div className="pt-meta">
                  <p className="pt-name">{p.name}</p>
                  <p className="pt-status">● Online</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. CHAT AREA */}
      <div className="chat-card">
        {(!isPatient && !selectedPatientId) ? (
          <div className="empty-chat-placeholder">🩺<p>Select a patient to begin</p></div>
        ) : (
          <>
            <div className="chat-header">
              <div className="header-left">
                <div className="profile-pill">
                  <div className="role-indicator">{isPatient ? 'MD' : 'PT'}</div>
                  <h2 className="header-name-text">{isPatient ? 'Dr. Sarah Smith' : selectedPatientId}</h2>
                </div>
              </div>
              <div className="header-right">
                <button onClick={() => startCall('audio')} className="action-icon-btn">📞</button>
                <button onClick={() => startCall('video')} className="action-icon-btn">📹</button>
              </div>
            </div>

            <div ref={scrollRef} className="message-scroll-area">
              {activeConversation.map((m) => {
                const isMe = m.senderId === user.username;
                return (
                  <div key={m.id} className={`message-wrapper ${isMe ? 'sent' : 'received'}`}>
                    <div className="bubble-container">
                      <div className="bubble-name-badge">
                        {isMe ? 'YOU' : m.senderName}
                      </div>
                      <p className="bubble-text-content">{m.text}</p>
                      <span className="bubble-timestamp">
                        {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="chat-input-footer">
              <div className="input-pill-container">
                <input 
                  type="text" 
                  className="text-field" 
                  placeholder="Type consultation notes..." 
                  value={inputText} 
                  onChange={(e) => setInputText(e.target.value)} 
                  onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()} 
                />
                <button onClick={handleSendMessage} className="send-arrow-btn">➔</button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default ChatSystem;