import React, { useState, useEffect } from 'react';
import { API_BASE_URL } from '../config';
import './Clinic.css';

const Clinic = () => {

    const [patients] = useState([
        { id: 'p1', name: 'John Doeui', lastMsg: 'Need analysis on scan...', status: 'online' },
        { id: 'p2', name: 'Priyadharshini', lastMsg: 'Medicine received, thanks!', status: 'online' },
        { id: 'p3', name: 'Gowtham', lastMsg: 'Check my vitals please', status: 'away' }
    ]);


    const [selectedPatient, setSelectedPatient] = useState(null);
    const [inputValue, setInputValue] = useState('');

    const [chatHistory, setChatHistory] = useState({
        p1: [{ type: 'patient', text: 'Hello Doctor, I uploaded my scan.', time: '1:40 PM' }],
        p2: [{ type: 'patient', text: 'helo', time: '1:52 PM' }, { type: 'doctor', text: 'Yes ma, medicine received?', time: '2:01 PM' }],
        p3: [{ type: 'patient', text: 'helo', time: '2:02 PM' }]
    });
    const [patientRecords, setPatientRecords] = useState([]);
    const [isLoadingRecords, setIsLoadingRecords] = useState(false);

    useEffect(() => {
        if (!selectedPatient) return;

        const fetchPatientRecords = async () => {
            setIsLoadingRecords(true);
            try {
                const response = await fetch(`${API_BASE_URL}/records/${selectedPatient.id}`);
                if (response.ok) {
                    const data = await response.json();
                    setPatientRecords(data);
                } else {
                    setPatientRecords([]);
                }
            } catch (err) {
                console.error("Failed to fetch patient records:", err);
                setPatientRecords([]);
            } finally {
                setIsLoadingRecords(false);
            }
        };

        fetchPatientRecords();
    }, [selectedPatient]);

    const handleSendMessage = () => {
        if (!inputValue.trim() || !selectedPatient) return;

        const newMessage = {
            type: 'doctor',
            text: inputValue,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };

        setChatHistory({
            ...chatHistory,
            [selectedPatient.id]: [...(chatHistory[selectedPatient.id] || []), newMessage]
        });
        setInputValue('');
    };

    return (
        <div className="clinic-master-container">
            {/* SIDEBAR: Patient List */}
            <div className="patient-sidebar">
                <div className="sidebar-search">
                    <input type="text" placeholder="Search Patients..." />
                </div>
                <div className="scrollable-list">
                    {patients.map(patient => (
                        <div
                            key={patient.id}
                            className={`patient-card ${selectedPatient?.id === patient.id ? 'active' : ''}`}
                            onClick={() => setSelectedPatient(patient)}
                        >
                            <div className="avatar-circle">{patient.name.charAt(0)}</div>
                            <div className="patient-meta">
                                <h4>{patient.name}</h4>
                                <p>{patient.lastMsg}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* MAIN AREA: The Chatbox */}
            <div className="chat-main-view">
                {selectedPatient ? (
                    <>
                        <div className="chat-header-bar">
                            <div className="header-info">
                                <h3>{selectedPatient.name}</h3>
                                <span className="secure-tag">ENCRYPTED CLINIC STREAM</span>
                            </div>
                        </div>

                        <div className="chat-body">
                            {chatHistory[selectedPatient.id]?.map((msg, idx) => (
                                <div key={idx} className={`msg-bubble ${msg.type}`}>
                                    <div className="msg-content">{msg.text}</div>
                                    <div className="msg-time">{msg.time}</div>
                                </div>
                            ))}
                        </div>

                        {/* Patient Records Section for Doctor */}
                        <div className="patient-records-section">
                            <h4 className="records-section-title">Patient Medical Vault</h4>
                            {isLoadingRecords ? (
                                <p className="loading-text">Loading clinical records...</p>
                            ) : patientRecords.length > 0 ? (
                                <div className="mini-records-list">
                                    {patientRecords.map(record => (
                                        <div key={record._id} className="mini-record-item">
                                            <div className="record-icon">{record.type[0]}</div>
                                            <div className="record-info">
                                                <p className="record-name">{record.title}</p>
                                                <p className="record-date">{record.date}</p>
                                            </div>
                                            <button
                                                className="record-view-btn"
                                                onClick={() => {
                                                    const win = window.open();
                                                    if (win) {
                                                        win.document.write(`<body style="margin:0"><embed src="${record.fileData}" width="100%" height="100%"></body>`);
                                                    }
                                                }}
                                            >
                                                View
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="no-records-text">No medical records shared by patient.</p>
                            )}
                        </div>

                        <div className="chat-input-area">
                            <input
                                value={inputValue}
                                onChange={(e) => setInputValue(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                                placeholder="Consultation input..."
                            />
                            <button onClick={handleSendMessage}>➤</button>
                        </div>
                    </>
                ) : (
                    <div className="no-chat-selected">
                        <div className="placeholder-icon">💬</div>
                        <p>Select a patient record to begin consultation</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Clinic;