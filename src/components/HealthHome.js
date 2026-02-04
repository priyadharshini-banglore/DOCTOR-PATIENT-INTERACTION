import React, { useState, useEffect } from 'react';
import './HealthHome.css';

const AVAILABLE_DOCTORS = [
  { id: 'dr_sarah', name: 'Dr. Sarah Smith', specialty: 'Neurology', photo: 'https://images.unsplash.com/photo-1559839734-2b71f1e3c7e5?auto=format&fit=crop&q=80&w=200', slots: ['09:00 AM', '11:30 AM', '02:00 PM'], unavailableSlots: ['09:00 AM'] },
  { id: 'dr_james', name: 'Dr. James Wilson', specialty: 'General Practice', photo: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&q=80&w=200', slots: ['10:00 AM', '01:00 PM', '04:30 PM'], unavailableSlots: [] },
  { id: 'dr_elena', name: 'Dr. Elena Rodriguez', specialty: 'Cardiology', photo: 'https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&q=80&w=200', slots: ['08:30 AM', '12:00 PM', '03:00 PM'], unavailableSlots: ['12:00 PM'] },
  { id: 'dr_chen', name: 'Dr. Wei Chen', specialty: 'Orthopedics', photo: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=200', slots: ['09:30 AM', '11:00 AM', '02:30 PM'], unavailableSlots: [] },
];


const HealthHome = ({ user }) => {
  const [isPrechecking, setIsPrechecking] = useState(false);
  const [symptomInput, setSymptomInput] = useState('');
  const [aiAnalysis, setAiAnalysis] = useState(null);
  const [view, setView] = useState('scan');
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [appointments, setAppointments] = useState([]);

  const role = user.role?.toUpperCase();

  useEffect(() => {
    const loadData = () => {
      const savedApts = JSON.parse(localStorage.getItem('twinkle_appointments') || '[]');
      if (role === 'DOCTOR') {
        // Show all appointments for doctors
        setAppointments(savedApts);
      } else {
        setAppointments(savedApts.filter(a => a.patientId === user.username));
      }
    };

    loadData();
    window.addEventListener('storage', loadData);
    return () => window.removeEventListener('storage', loadData);
  }, [role, user.username, user.name]);

  const runAiPrecheck = async () => {
    if (!symptomInput.trim()) return;

    // Reset previous selection state for a fresh search
    setAiAnalysis(null);
    setSelectedDoctor(null);
    setSelectedSlot(null);
    setIsPrechecking(true);

    setTimeout(() => {
      let specialty = "General Practice";
      const input = symptomInput.toLowerCase();

      // Expanded Keyword Mapping
      if (input.includes("head") || input.includes("brain") || input.includes("migraine") || input.includes("dizzy")) {
        specialty = "Neurology";
      } else if (input.includes("heart") || input.includes("chest") || input.includes("pulse") || input.includes("blood pressure")) {
        specialty = "Cardiology";
      } else if (input.includes("bone") || input.includes("joint") || input.includes("fracture") || input.includes("leg") || input.includes("arm") || input.includes("back") || input.includes("knee")) {
        specialty = "Orthopedics";
      }

      setAiAnalysis({
        specialist: specialty,
        urgency: (input.includes("pain") || input.includes("headache") || input.includes("chest") || input.includes("fracture")) ? "Urgent" : "Standard",
        summary: `Symptom analysis suggests a consultation with ${specialty === 'General Practice' ? 'a General Practitioner' : 'the ' + specialty + ' department'}.`
      });
      setIsPrechecking(false);
    }, 1500);
  };

  const handleBooking = () => {
    if (!selectedDoctor || !selectedSlot) return;

    const newAppointment = {
      id: `apt_${Date.now()}`,
      patientId: user.username,
      patientName: user.name,
      doctorId: selectedDoctor.id,
      doctorName: selectedDoctor.name,
      date: new Date().toLocaleDateString(),
      time: selectedSlot,
      summary: aiAnalysis?.summary || symptomInput
    };

    const existing = JSON.parse(localStorage.getItem('twinkle_appointments') || '[]');
    localStorage.setItem('twinkle_appointments', JSON.stringify([...existing, newAppointment]));
    window.dispatchEvent(new Event('storage'));
    setView('success');
  };

  if (role === 'DOCTOR') {
    return (
      <div className="hh-container">
        <header className="hh-header">
          <div>
            <p className="hh-subtitle" style={{ letterSpacing: '0.5em' }}>Clinical Control Node</p>
            <h1 className="hh-title">Doctor <span>Workspace</span></h1>
          </div>
        </header>

        <div className="hh-doctor-dashboard" style={{ maxWidth: '1000px', margin: '0 auto' }}>
          <div className="hh-terminal" style={{ padding: '2.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                <span style={{ fontSize: '2rem' }}>📅</span>
                <h3 style={{ color: 'white', textTransform: 'uppercase', fontWeight: 900 }}>Today's Schedule</h3>
              </div>
              <span className="hh-subtitle" style={{ color: '#db2777', fontWeight: 900 }}>
                {appointments.length} ACTIVE SESSIONS
              </span>
            </div>

            <div className="appointment-list-wrapper">
              {appointments.length > 0 ? (
                appointments.map((apt) => (
                  <div key={apt.id} className="hh-list-item" style={{
                    background: 'rgba(255, 255, 255, 0.05)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '1.5rem',
                    marginBottom: '1rem',
                    borderRadius: '1.5rem',
                    borderLeft: '4px solid #db2777'
                  }}>
                    <div>
                      <h4 style={{ color: 'white', margin: 0, fontSize: '1.2rem', fontWeight: 800 }}>{apt.patientName}</h4>
                      <p className="hh-subtitle" style={{ margin: '0.2rem 0 0', color: '#94a3b8' }}>{apt.summary || 'General Consultation'}</p>
                      <p className="hh-subtitle" style={{ margin: '0.2rem 0 0', fontSize: '0.9rem', color: '#f472b6' }}>
                        <span style={{ color: '#cbd5e1' }}>with</span> {apt.doctorName}
                      </p>
                    </div>

                    <div style={{ textAlign: 'right' }}>
                      <p style={{ color: '#db2777', fontWeight: 900, fontSize: '1.1rem', margin: 0 }}>{apt.time}</p>
                      <button
                        className="hh-btn-primary"
                        style={{ padding: '0.5rem 1rem', fontSize: '10px', marginTop: '0.5rem' }}
                        onClick={() => window.location.href = '/clinics'}
                      >
                        OPEN CLINIC
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div style={{ textAlign: 'center', padding: '5rem', opacity: 0.3 }}>
                  <p className="hh-subtitle">No appointments found in the system for your profile.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (view === 'success') {
    return (
      <div className="hh-container" style={{ textAlign: 'center', paddingTop: '5rem' }}>
        <div style={{ fontSize: '5rem', marginBottom: '2rem' }}>✅</div>
        <h2 className="hh-title">Booking <span>Secured</span></h2>
        <button className="hh-btn-primary" style={{ marginTop: '2rem', maxWidth: '300px' }} onClick={() => setView('scan')}>Back</button>
      </div>
    );
  }

  return (
    <div className="hh-container">
      <header className="hh-header">
        <h1 className="hh-title">Bio <span>Terminal</span></h1>
      </header>

      {view === 'scan' ? (
        <div className="hh-terminal">
          <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
            <span style={{ fontSize: '2rem' }}>🧠</span>
            <h3 style={{ color: 'white', textTransform: 'uppercase', fontWeight: 900 }}>Neural Triage</h3>
          </div>
          {!aiAnalysis ? (
            <>
              <textarea
                className="hh-textarea"
                placeholder="Describe your condition..."
                value={symptomInput}
                onChange={(e) => setSymptomInput(e.target.value)}
              />
              <button
                className="hh-btn-primary"
                style={{ marginTop: '2rem' }}
                disabled={isPrechecking || !symptomInput}
                onClick={runAiPrecheck}
              >
                {isPrechecking ? "Scanning..." : "Initiate Neural Scan"}
              </button>
            </>
          ) : (
            <div style={{ color: 'white' }}>
              <h2 style={{ fontSize: '2rem', fontStyle: 'italic' }}>{aiAnalysis.specialist}</h2>
              <p style={{ margin: '1.5rem 0', opacity: 0.7 }}>{aiAnalysis.summary}</p>
              <button className="hh-btn-primary" onClick={() => setView('select_doctor')}>Match Specialists</button>
            </div>
          )}
        </div>
      ) : (
        <div className="hh-specialist-view" style={{ width: '100%' }}>
          <div style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <button className="hh-btn-secondary" onClick={() => setView('scan')} style={{ width: 'auto', padding: '0.5rem 1rem' }}>← Back</button>
            <h2 className="hh-title" style={{ fontSize: '1.2rem' }}>Matched <span>{aiAnalysis?.specialist}</span> Specialists</h2>
          </div>
          <div className="hh-doctor-grid">
            {AVAILABLE_DOCTORS.filter(d => d.specialty === aiAnalysis?.specialist).map(doc => (
              <div key={doc.id} className="hh-card" style={{ padding: '2rem' }}>
                <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                  <img src={doc.photo} style={{ width: '80px', height: '80px', borderRadius: '1.5rem', objectFit: 'cover' }} alt={doc.name} />
                  <div>
                    <h4 style={{ margin: 0, fontWeight: 900 }}>{doc.name}</h4>
                    <p className="hh-subtitle" style={{ margin: 0 }}>{doc.specialty}</p>
                  </div>
                </div>
                <div className="hh-slot-grid">
                  {doc.slots.map(slot => {
                    const isUnavailable = doc.unavailableSlots?.includes(slot);
                    return (
                      <button
                        key={slot}
                        className={`hh-slot-btn ${selectedSlot === slot ? 'selected' : ''} ${isUnavailable ? 'unavailable' : ''}`}
                        onClick={() => {
                          if (isUnavailable) {
                            alert("Doctor is not available at this time.");
                            return;
                          }
                          setSelectedDoctor(doc);
                          setSelectedSlot(slot);
                        }}
                      >
                        {slot}
                        {isUnavailable && <span style={{ display: 'block', fontSize: '8px', opacity: 0.7 }}>Unavailable</span>}
                      </button>
                    );
                  })}
                </div>
                <button
                  className="hh-btn-primary"
                  style={{ marginTop: '2rem', padding: '1rem' }}
                  disabled={!selectedSlot}
                  onClick={handleBooking}
                >
                  Confirm Booking
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default HealthHome;