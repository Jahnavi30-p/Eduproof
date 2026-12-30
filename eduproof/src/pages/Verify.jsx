import React, { useState } from 'react';
import CryptoJS from 'crypto-js';
import { auth, db } from '../firebase';
import { collection, query, where, getDocs } from "firebase/firestore";
import { initBlockchain, verifyOnBlockchain } from '../blockchainService';

export default function Verify() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [txInput, setTxInput] = useState("");

  // Helper to fetch Batch ID from Firestore based on student email
  const fetchStudentBatch = async (email) => {
    try {
      const q = query(collection(db, "users"), where("email", "==", email));
      const querySnapshot = await getDocs(q);
      if (!querySnapshot.empty) {
        return querySnapshot.docs[0].data().batchId || "Not Assigned";
      }
      return "User Not Found";
    } catch (error) {
      console.error("Error fetching batch:", error);
      return "Error";
    }
  };

  const processVerification = async (hash) => {
    setLoading(true);
    setResult(null);
    try {
      await initBlockchain();
      const blockchainResult = await verifyOnBlockchain(hash);

      // Check if blockchain confirmed the document exists
      if (blockchainResult && blockchainResult.exists) {
        
        // IMPORTANT: Fetch the Batch ID from Firestore because 
        // it might not be stored directly on the blockchain ledger.
        const studentEmail = blockchainResult.studentEmail;
        const firestoreBatchId = await fetchStudentBatch(studentEmail);
        
        setResult({ 
          status: 'Verified', 
          data: { 
            ...blockchainResult, 
            batchId: firestoreBatchId // This overwrites any undefined blockchain batchId
          } 
        });
      } else {
        setResult({ status: 'Invalid' });
      }
    } catch (err) {
      console.error("Verification failed:", err);
      setResult({ status: 'Invalid' });
    }
    setLoading(false);
  };

  const handleFileVerify = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const hash = CryptoJS.SHA256(
        CryptoJS.lib.WordArray.create(event.target.result)
      ).toString();
      // Ensure hash starts with 0x if your smart contract expects it
      const formattedHash = hash.startsWith('0x') ? hash : `0x${hash}`;
      await processVerification(formattedHash);
    };
    reader.readAsArrayBuffer(file);
  };

  const handleHashVerify = async () => {
    if (!txInput.trim()) {
      alert("Please enter a file hash");
      return;
    }
    let hash = txInput.trim();
    // Auto-prefix 0x if user forgot it
    if (!hash.startsWith('0x')) hash = `0x${hash}`;
    await processVerification(hash);
  };

  return (
    <div className="flex flex-col items-center justify-center mt-20 px-4">
      <div className="glass-card max-w-2xl w-full text-center py-16" style={{ padding: '40px', borderRadius: '20px', background: 'rgba(255,255,255,0.02)', border: '1px solid #334155' }}>

        <h2 className="text-4xl font-extrabold mb-4" style={{ color: 'white' }}>🔍 Verify Document</h2>
        <p className="text-gray-400 mb-8" style={{ color: '#94a3b8' }}>Search the immutable blockchain ledger by Hash or upload file</p>

        {/* Option 1: Manual hash input */}
        <div className="flex gap-2" style={{ marginBottom: '20px', display: 'flex' }}>
          <input
            type="text"
            placeholder="0x... paste file hash here"
            className="glass-input flex-1"
            style={{ flex: 1, padding: '12px', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', border: '1px solid #334155', color: 'white', marginRight: '10px' }}
            value={txInput}
            onChange={(e) => setTxInput(e.target.value)}
          />
          <button
            className="glass-btn"
            style={{ padding: '12px 24px', borderRadius: '8px', background: '#22c55e', color: 'white', fontWeight: 'bold', cursor: 'pointer', border: 'none' }}
            onClick={handleHashVerify}
            disabled={loading}
          >
            {loading ? "Checking..." : "Verify Now"}
          </button>
        </div>

        {/* Option 2: Upload file */}
        <div style={{ borderTop: '1px solid #334155', paddingTop: '20px' }}>
          <p style={{ color: '#94a3b8', marginBottom: '10px', fontSize: '0.9rem' }}>
            — OR upload the original file —
          </p>
          <input
            type="file"
            onChange={handleFileVerify}
            style={{ color: 'white' }}
          />
        </div>

        {loading && (
          <p style={{ color: '#60a5fa', marginTop: '20px' }}>
            🔍 Querying Smart Contract & Firestore...
          </p>
        )}

        {result && (
          <div style={{
            marginTop: '30px',
            padding: '25px',
            borderRadius: '12px',
            background: result.status === 'Verified' ? 'rgba(6, 95, 70, 0.3)' : 'rgba(127, 29, 29, 0.3)',
            border: `1px solid ${result.status === 'Verified' ? '#10b981' : '#f87171'}`,
            textAlign: 'left',
            color: 'white'
          }}>
            {result.status === 'Verified' ? (
              <div style={{ position: 'relative' }}>
                <h3 style={{ color: '#4ade80', marginBottom: '20px', fontSize: '1.4rem' }}>✅ Document Verified</h3>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                  <p><strong>Student Email:</strong><br/><span style={{color: '#cbd5e1'}}>{result.data.studentEmail}</span></p>
                  
                  <p><strong>Batch ID:</strong><br/>
                    <span style={{ 
                      background: '#1e40af', color: 'white', padding: '4px 12px', 
                      borderRadius: '12px', fontSize: '0.85rem', fontWeight: 'bold', display: 'inline-block', marginTop: '5px'
                    }}>
                      {result.data.batchId}
                    </span>
                  </p>

                  <p><strong>Assignment Name:</strong><br/><span style={{color: '#cbd5e1'}}>{result.data.assignmentName || "N/A"}</span></p>
                  
                  <p><strong>Status:</strong><br/>
                    <span style={{ color: result.data.status === 'Signed' ? '#4ade80' : '#fbbf24' }}>
                      {result.data.status}
                    </span>
                  </p>

                  <p><strong>AI Credibility:</strong><br/><span style={{color: '#cbd5e1'}}>{result.data.aiScore || "Validated"}</span></p>
                  <p><strong>Blockchain Time:</strong><br/><span style={{color: '#cbd5e1'}}>{result.data.timestamp}</span></p>
                </div>

                <div style={{ marginTop: '20px', paddingTop: '15px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                   <p style={{ fontSize: '0.7rem', color: '#94a3b8', wordBreak: 'break-all' }}>
                    <strong>IPFS/Blockchain Hash:</strong><br/> {result.data.ipfsHash || "Storage Pointer Active"}
                  </p>
                </div>
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '10px' }}>
                <p style={{ color: '#f87171', fontWeight: 'bold' }}>✗ Invalid Document</p>
                <p style={{ fontSize: '0.85rem', color: '#fca5a5' }}>This record was not found on the EduProof blockchain ledger.</p>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}