import React from "react";
import { useViolation } from "../context/ViolationContext";

export default function ProctoringReport() {
  const {
    violations,
    integrity,
    faceDetected,
  } = useViolation();

  return (
    <div
      style={{
        marginTop: 20,
        background: "#fff",
        padding: 20,
        borderRadius: 10,
        boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
      }}
    >
      <h2>AI Proctoring Report</h2>

      <hr />

      <p>
        <strong>Face Status : </strong>

        {faceDetected ? (
          <span style={{ color: "green" }}>
            Detected
          </span>
        ) : (
          <span style={{ color: "red" }}>
            Not Detected
          </span>
        )}
      </p>

      <p>
        <strong>Total Violations :</strong>{" "}
        {integrity.totalViolations}
      </p>

      <p>
        <strong>Integrity Score :</strong>{" "}
        {integrity.integrityScore}%
      </p>

      <p>
        <strong>Status :</strong>{" "}
        <span
          style={{
            color:
              integrity.status === "Normal"
                ? "green"
                : integrity.status ===
                  "Suspicious"
                ? "orange"
                : "red",
            fontWeight: "bold",
          }}
        >
          {integrity.status}
        </span>
      </p>

      <hr />

      <h3>Violation History</h3>

      {violations.length === 0 ? (
        <p>No violations detected.</p>
      ) : (
        <div
          style={{
            maxHeight: 300,
            overflowY: "auto",
          }}
        >
          {violations.map((v) => (
            <div
              key={v.id}
              style={{
                border: "1px solid #ddd",
                borderRadius: 8,
                padding: 10,
                marginBottom: 10,
              }}
            >
              <p>
                <strong>Type:</strong>{" "}
                {v.type}
              </p>

              <p>
                <strong>Severity:</strong>{" "}
                {v.severity}
              </p>

              {v.confidence !== null && (
                <p>
                  <strong>
                    Confidence:
                  </strong>{" "}
                  {(v.confidence * 100).toFixed(
                    1
                  )}
                  %
                </p>
              )}

              {v.details && (
                <p>
                  <strong>Details:</strong>{" "}
                  {v.details}
                </p>
              )}

              <p>
                <strong>Time:</strong>{" "}
                {v.time}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}