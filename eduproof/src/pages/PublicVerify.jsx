import React, { useState } from "react";
import CryptoJS from "crypto-js";
import { initBlockchain, verifyOnBlockchain } from "../blockchainService";

export default function PublicVerify() {

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleVerify = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setLoading(true);
    setResult(null);

    const reader = new FileReader();

    reader.onload = async (event) => {
      try {
        const fileData = event.target.result;

        const hash = CryptoJS.SHA256(
          CryptoJS.lib.WordArray.create(fileData)
        ).toString();
        console.log("PUBLIC VERIFY HASH:", hash);

        // 🔗 VERIFY FROM BLOCKCHAIN
        await initBlockchain();
        const data = await verifyOnBlockchain(hash);

        if (data && data.exists) {
          setResult({
            found: true,
            assignmentName: data.assignmentName,
            studentEmail: data.studentEmail,
            status: data.status,
            aiScore: data.aiScore,
            ipfsHash: data.ipfsHash,
            timestamp: data.timestamp
          });
        } else {
          setResult({ found: false });
        }

      } catch (err) {
        console.error(err);
        setResult({ found: false });
      }

      setLoading(false);
    };

    reader.readAsArrayBuffer(file);
  };

  const getStatusColor = (status) => {
    if (!status) return "#374151";
    if (status.toLowerCase().includes("signed")) return "#065f46";
    if (status.toLowerCase().includes("rejected")) return "#7f1d1d";
    if (status.toLowerCase().includes("resubmit")) return "#92400e";
    return "#374151";
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg,#0f172a,#1e293b)",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
    }}>

      <div style={{
        width: "480px",
        background: "#1e293b",
        padding: "35px",
        borderRadius: "12px",
        boxShadow: "0 10px 25px rgba(0,0,0,0.5)",
        textAlign: "center",
      }}>

        <h2 style={{ color: "#fbbf24" }}>Verify Assignment</h2>
        <p style={{ color: "#cbd5f5", fontSize: "14px" }}>
          Upload file to verify on blockchain
        </p>

        <input
          type="file"
          accept=".doc,.docx,.pdf"
          onChange={handleVerify}
          style={{ marginTop: "20px", color: "white" }}
        />

        {loading && (
          <p style={{ marginTop: "15px", color: "#93c5fd" }}>
            Verifying on blockchain...
          </p>
        )}

        {result && result.found && (
          <div style={{
            marginTop: "25px",
            padding: "20px",
            borderRadius: "10px",
            background: getStatusColor(result.status),
            color: "white",
            textAlign: "left",
          }}>

            <h3>✅ Verified on Blockchain</h3>

            <p><b>Assignment:</b> {result.assignmentName}</p>
            <p><b>Student:</b> {result.studentEmail}</p>
            <p><b>Status:</b> {result.status}</p>
            <p><b>AI Score:</b> {result.aiScore}</p>
            <p><b>Timestamp:</b> {result.timestamp}</p>

            <p>
              <b>IPFS File:</b>{" "}
              <a
                href={`https://gateway.pinata.cloud/ipfs/${result.ipfsHash}`}
                target="_blank"
                rel="noreferrer"
                style={{ color: "#fbbf24" }}
              >
                View Document
              </a>
            </p>
          </div>
        )}

        {result && !result.found && (
          <div style={{
            marginTop: "20px",
            padding: "18px",
            borderRadius: "10px",
            background: "#7f1d1d",
            color: "white",
          }}>
            ❌ Document not found on blockchain
          </div>
        )}

      </div>
    </div>
  );
}