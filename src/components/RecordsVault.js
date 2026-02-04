import React, { useState, useEffect, useRef } from 'react';
import { API_BASE_URL } from '../config';
import './RecordsVault.css';

const RecordsVault = ({ user }) => {
  const [records, setRecords] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isLocal, setIsLocal] = useState(false);
  const fileInputRef = useRef(null);

  const API_BASE = `${API_BASE_URL}/records`;

  useEffect(() => {
    const fetchRecords = async () => {
      setIsLoading(true);
      try {
        const endpoint = user.role === 'doctor'
          ? `${API_BASE_URL}/all-records`
          : `${API_BASE}/${user.username}`;
        const response = await fetch(endpoint);
        if (response.ok) {
          setRecords(await response.json());
          setIsLocal(false);
        } else {
          throw new Error();
        }
      } catch (err) {
        setIsLocal(true);
        const allRecords = JSON.parse(localStorage.getItem('twinkle_records') || '[]');
        setRecords(allRecords.filter((r) => r.userId === user.username));
      } finally {
        setIsLoading(false);
      }
    };
    fetchRecords();
  }, [user.username, API_BASE]);

  const handleFileUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    const reader = new FileReader();

    reader.onload = async (e) => {
      const base64Data = e.target?.result;
      const newRecord = {
        title: file.name.split('.')[0],
        date: new Date().toLocaleDateString(),
        type: file.type.split('/')[1]?.toUpperCase() || 'FILE',
        fileData: base64Data,
        fileName: file.name,
        userId: user.username
      };

      try {
        const response = await fetch(API_BASE, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newRecord)
        });
        if (response.ok) {
          const savedRecord = await response.json();
          setRecords(prev => [savedRecord, ...prev]);
        } else {
          throw new Error();
        }
      } catch (err) {
        const localRecord = { ...newRecord, _id: Date.now().toString() };
        const allRecords = JSON.parse(localStorage.getItem('twinkle_records') || '[]');
        localStorage.setItem('twinkle_records', JSON.stringify([localRecord, ...allRecords]));
        setRecords(prev => [localRecord, ...prev]);
        setIsLocal(true);
      } finally {
        setIsUploading(false);
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    };
    reader.readAsDataURL(file);
  };

  const deleteRecord = async (id) => {
    if (!id) return;
    try {
      if (!isLocal) {
        await fetch(`${API_BASE}/${id}`, { method: 'DELETE' });
      }
      setRecords(prev => prev.filter(r => (r._id || r.id) !== id));
      if (isLocal) {
        const allRecords = JSON.parse(localStorage.getItem('twinkle_records') || '[]');
        const filtered = allRecords.filter((r) => (r._id || r.id) !== id);
        localStorage.setItem('twinkle_records', JSON.stringify(filtered));
      }
    } catch (err) {
      console.error(err);
    }
  };
  return (
    <div className="vault-container">
      <div className="vault-header">
        <div className="vault-title">
          <h2>Health Vault</h2>
          <div className="status-indicator">
            <span className={`dot ${isLocal ? 'offline' : 'online'}`}></span>
            <p className="status-text">
              {isLocal ? 'Offline Storage Active' : 'Secured Cloud Active'}
            </p>
          </div>
        </div>
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileUpload}
          className="hidden"
          style={{ display: 'none' }}
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          className="upload-btn"
        >
          {isUploading ? "ENCRYPTING..." : "UPLOAD NEW RECORD"}
        </button>
      </div>

      <div className="records-card">
        {isLoading ? (
          <div className="loading-state">
            <div className="spinner"></div>
            <p className="status-text" style={{ color: '#94a3b8' }}>Syncing Clinical Data...</p>
          </div>
        ) : (
          <div className="records-list">
            {records.length === 0 ? (
              <div style={{ padding: '8rem', textAlign: 'center' }}>
                <div style={{ fontSize: '4rem', marginBottom: '1.5rem', opacity: 0.2 }}>📂</div>
                <p className="status-text" style={{ color: '#94a3b8' }}>No records found in vault.</p>
              </div>
            ) : (
              records.map((r) => (
                <div key={r._id || r.id} className="record-row">
                  <div className="record-info-group">
                    <div className="type-icon">{r.type[0]}</div>
                    <div className="record-details">
                      <p className="record-title">{r.title}</p>
                      <div className="record-meta">
                        <span className="meta-date">{r.date}</span>
                        <span style={{ color: '#e2e8f0' }}>•</span>
                        <span className="meta-type">{r.type}</span>
                        {user.role === 'doctor' && r.patientName && (
                          <>
                            <span style={{ color: '#e2e8f0' }}>•</span>
                            <span className="meta-patient" style={{ color: '#f472b6', fontWeight: 'bold' }}>
                              Patient: {r.patientName}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="action-btns">
                    <button
                      onClick={() => {
                        const win = window.open();
                        if (win) {
                          win.document.title = r.title;
                          win.document.write(`
                            <body style="margin:0;background:#000;display:flex;align-items:center;justify-center">
                              <embed src="${r.fileData}" width="100%" height="100%">
                            </body>`);
                        }
                      }}
                      className="view-btn"
                    >
                      View
                    </button>
                    <button
                      onClick={() => deleteRecord(r._id || r.id)}
                      className="delete-btn"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default RecordsVault;