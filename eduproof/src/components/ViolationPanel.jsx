import React from "react";
import { useViolation } from "../context/ViolationContext";

export default function ViolationPanel() {
  const {
    faceDetected,
    violations,
    integrity,
  } = useViolation();

  return (
    <div
      style={{
        padding: 20,
        border: "2px solid gray",
        borderRadius: 10,
        marginTop: 20,
      }}
    >
      <h2>Live Proctoring Status</h2>

      <h3>
        Face :
        {faceDetected ? (
          <span style={{ color: "green" }}>
            {" "}Detected
          </span>
        ) : (
          <span style={{ color: "red" }}>
            {" "}Not Detected
          </span>
        )}
      </h3>

      <hr />

      <h3>
        Integrity Score : {integrity.integrityScore}%
      </h3>

      <h3>
        Status : {integrity.status}
      </h3>

      <h3>
        Total Violations : {violations.length}
      </h3>

      <ul>
        {violations.map((v) => (
          <li key={v.id}>
            <strong>{v.type}</strong>

            {" - "}

            {v.time}

            {v.severity && (
              <>
                {" | "}
                {v.severity}
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}