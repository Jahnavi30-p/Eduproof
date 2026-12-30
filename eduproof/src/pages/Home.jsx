import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function Home() {
  const navigate = useNavigate();

  return (
    <div className="container">
      {/* Hero */}
      <div className="glass" style={{ padding: '80px 40px', textAlign: 'center', marginBottom: '60px' }}>
        <h1 style={{ fontSize: '3.5rem', marginBottom: '20px', background: 'linear-gradient(to right, #60a5fa, #34d399)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          Secure Your Academic Future
        </h1>
        <p style={{ fontSize: '1.25rem', color: '#94a3b8', maxWidth: '700px', margin: '0 auto 40px' }}>
          EduProof uses blockchain technology to create tamper-proof certificates. Verify, share, and protect your credentials instantly.
        </p>
        <button onClick={() => navigate('/login')} className="glass-btn" style={{ padding: '15px 40px', fontSize: '1.1rem' }}>
          Get Started
        </button>
      </div>

      {/* How it Works / About */}
      <div id="about" style={{ marginBottom: '80px' }}>
        <h2 style={{ textAlign: 'center', marginBottom: '40px' }}>How It Works</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '30px' }}>
          {['Hashing', 'Storage', 'Verification'].map((step, i) => (
            <div key={i} className="glass" style={{ padding: '30px', textAlign: 'center' }}>
              <div style={{ fontSize: '2rem', marginBottom: '15px' }}>{['🔒', '⛓️', '✅'][i]}</div>
              <h3>{step}</h3>
              <p style={{ color: '#94a3b8', marginTop: '10px' }}>
                {i === 0 && "Your documents are converted into a unique digital fingerprint (SHA-256)."}
                {i === 1 && "The hash is permanently recorded on the blockchain ledger."}
                {i === 2 && "Anyone can verify the authenticity without seeing the private data."}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Help Desk */}
      <div className="glass" style={{ padding: '40px' }}>
        <h2 style={{ marginBottom: '20px' }}>Help Desk & Support</h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px' }}>
          <div style={{ flex: 1, minWidth: '250px' }}>
            <h4>Contact Us</h4>
            <p style={{ color: '#94a3b8' }}>support@eduproof.io</p>
            <p style={{ color: '#94a3b8' }}>+1 (555) 000-1234</p>
          </div>
          <div style={{ flex: 1, minWidth: '250px' }}>
            <h4>FAQs</h4>
            <p style={{ color: '#94a3b8' }}>• Is my file stored? No, only the hash is.</p>
            <p style={{ color: '#94a3b8' }}>• Is it free? Basic verification is always free.</p>
          </div>
        </div>
      </div>
    </div>
  );
}