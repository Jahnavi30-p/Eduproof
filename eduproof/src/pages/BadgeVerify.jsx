import React, { useState, useEffect } from 'react';
import { initBadgeBlockchain, verifyBadgeOnChain } from '../badgeService';
import { useParams } from 'react-router-dom';

export default function BadgeVerify() {
  const [badgeId, setBadgeId] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const params = useParams();

  useEffect(() => {
    if (params?.badgeId) {
      setBadgeId(params.badgeId);
      handleVerifyById(params.badgeId);
    }
  }, [params?.badgeId]);

  const handleVerifyById = async (id) => {
    if (!id?.trim()) return;
    setLoading(true);
    setResult(null);
    try {
      await initBadgeBlockchain();
      const badge = await verifyBadgeOnChain(id.trim());
      if (badge && badge.exists) {
        setResult({ status: 'Valid', data: badge });
      } else {
        setResult({ status: 'Invalid' });
      }
    } catch (err) {
      setResult({ status: 'Invalid' });
    }
    setLoading(false);
  };

  const handleVerify = async () => {
    if (!badgeId.trim()) {
      alert("Please enter a Badge ID");
      return;
    }
    await handleVerifyById(badgeId);
  };

  return (
    <div className="container" style={{ textAlign: 'center', paddingTop: '50px' }}>
      <div className="glass" style={{ maxWidth: '600px', margin: '0 auto', padding: '40px' }}>

        <h2 style={{ color: '#fbbf24', marginBottom: '10px' }}>🏆 Verify Badge</h2>
        <p style={{ color: '#94a3b8', marginBottom: '30px' }}>
          Enter the Badge ID from the QR code to verify authenticity
        </p>

        <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
          <input
            type="text"
            placeholder="Enter Badge ID..."
            value={badgeId}
            onChange={(e) => setBadgeId(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleVerify()}
            className="glass-input"
            style={{ flex: 1 }}
          />
          <button
            onClick={handleVerify}
            className="glass-btn"
            disabled={loading}
            style={{ borderColor: '#fbbf24', color: '#fbbf24' }}
          >
            {loading ? "Verifying..." : "Verify"}
          </button>
        </div>

        {loading && (
          <p style={{ color: '#60a5fa' }}>🔍 Verifying badge...</p>
        )}

        {result && (
          <div style={{
            marginTop: '20px',
            padding: '25px',
            borderRadius: '12px',
            background: result.status === 'Valid' ? '#065f46' : '#7f1d1d',
            textAlign: 'left'
          }}>

            {result.status === 'Valid' ? (
              <div>
                <div style={{ textAlign: 'center', marginBottom: '20px' }}>
                  <div style={{ fontSize: '3rem' }}>
                    {result.data.badgeType === 'Assignment Excellence' ? '🏆' : '⭐'}
                  </div>
                  <h3 style={{ color: '#4ade80', margin: '10px 0 5px' }}>
                    ✅ Valid Badge!
                  </h3>
                  <h2 style={{ color: 'white', margin: '0' }}>
                    {result.data.title}
                  </h2>
                  <span style={{
                    background: result.data.badgeType === 'Assignment Excellence' ? '#92400e' : '#1e40af',
                    color: 'white',
                    padding: '3px 12px',
                    borderRadius: '20px',
                    fontSize: '0.8rem',
                    marginTop: '8px',
                    display: 'inline-block'
                  }}>
                    {result.data.badgeType}
                  </span>

                  {result.data.batchId && result.data.batchId !== 'Not Assigned' && (
                    <div style={{ marginTop: '8px' }}>
                      <span style={{
                        background: '#1e40af', color: 'white',
                        padding: '3px 12px', borderRadius: '20px', fontSize: '0.8rem'
                      }}>
                        🎓 Batch: {result.data.batchId}
                      </span>
                    </div>
                  )}
                </div>

                <div style={{
                  background: 'rgba(255,255,255,0.1)',
                  borderRadius: '8px',
                  padding: '15px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px'
                }}>
                  <p style={{ color: '#a7f3d0', margin: 0 }}>
                    <strong>👤 Student:</strong> {result.data.studentEmail}
                  </p>
                  <p style={{ color: '#a7f3d0', margin: 0 }}>
                    <strong>📝 Description:</strong> {result.data.description}
                  </p>
                  <p style={{ color: '#a7f3d0', margin: 0 }}>
                    <strong>👨‍🏫 Issued By:</strong> {result.data.issuedBy}
                  </p>
                  <p style={{ color: '#a7f3d0', margin: 0 }}>
                    <strong>📅 Issued On:</strong> {result.data.issuedAt}
                  </p>
                  {result.data.verifiedOnChain ? (
                    <p style={{ color: '#6ee7b7', fontSize: '0.75rem', margin: 0 }}>
                      🔗 Verified on Blockchain + Firebase
                    </p>
                  ) : (
                    <p style={{ color: '#6ee7b7', fontSize: '0.75rem', margin: 0 }}>
                      🔥 Verified on Firebase
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '3rem' }}>❌</div>
                <h3 style={{ color: '#f87171' }}>Invalid Badge</h3>
                <p style={{ color: '#fca5a5' }}>
                  This badge ID was not found. It may be invalid or not yet issued.
                </p>
              </div>
            )}

          </div>
        )}

      </div>
    </div>
  );
}
