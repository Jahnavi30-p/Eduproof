import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  useRef,
} from "react";

import {
  createReport,
  addLiveViolation,
} from "../services/liveReportService";

const ViolationContext = createContext();

export const ViolationProvider = ({ children }) => {
  const [faceDetected, setFaceDetected] = useState(false);

  const [faceLandmarks, setFaceLandmarksState] = useState(null);

  const [violations, setViolations] = useState([]);

  const lastViolationTime = useRef({});

  useEffect(() => {
    createReport();
  }, []);

  const setFaceLandmarks = useCallback((data) => {
    setFaceLandmarksState(data);
  }, []);

  const calculateScore = (list) => {
    let score = 100;

    list.forEach((v) => {
      switch (v.type) {
        case "Mobile Phone Detected":
          score -= 15;
          break;

        case "Multiple Persons Detected":
          score -= 20;
          break;

        case "Face Not Detected":
          score -= 10;
          break;

        case "Head Turned Left":
        case "Head Turned Right":
        case "Head Turned Up":
        case "Head Turned Down":
          score -= 5;
          break;

        case "Looking Left":
        case "Looking Right":
        case "Looking Up":
        case "Looking Down":
          score -= 5;
          break;

        case "Book Detected":
        case "Paper Detected":
          score -= 10;
          break;

        case "Tab Switching Detected":
    score -= 10;
    break;

        case "Fullscreen Exited":
          score -= 10;
          break;

        case "Copy Paste Attempt":
          score -= 15;
          break;

        default:
          break;
      }
    });

    if (score < 0) score = 0;

    let status = "Normal";

    if (score >= 80) {
      status = "Normal";
    } else if (score >= 50) {
      status = "Suspicious";
    } else {
      status = "High Risk";
    }

    return {
      integrityScore: score,
      status,
      totalViolations: list.length,
    };
  };

  const addViolation = useCallback((violation) => {
    const now = Date.now();

    const type =
      typeof violation === "string"
        ? violation
        : violation.type;

    if (
      lastViolationTime.current[type] &&
      now - lastViolationTime.current[type] < 5000
    ) {
      console.log("Ignored Duplicate:", type);
      return;
    }

    lastViolationTime.current[type] = now;

    const newViolation = {
      id: now,

      type,

      severity:
        typeof violation === "string"
          ? "medium"
          : violation.severity || "medium",

      confidence:
        typeof violation === "string"
          ? null
          : violation.confidence ?? null,

      screenshot:
        typeof violation === "string"
          ? null
          : violation.screenshot ?? null,

      details:
        typeof violation === "string"
          ? ""
          : violation.details || "",

      time: new Date().toLocaleTimeString(),
    };

    setViolations((prev) => {
      const updated = [...prev, newViolation];

      const score = calculateScore(updated);

      addLiveViolation(
        newViolation,
        score,
        score.status
      );

      return updated;
    });
  }, []);

  const clearViolations = () => {
    setViolations([]);
    lastViolationTime.current = {};
  };

  return (
    <ViolationContext.Provider
      value={{
        faceDetected,
        setFaceDetected,

        faceLandmarks,
        setFaceLandmarks,

        violations,
        addViolation,
        clearViolations,

        integrity: calculateScore(violations),
      }}
    >
      {children}
    </ViolationContext.Provider>
  );
};

export const useViolation = () =>
  useContext(ViolationContext);