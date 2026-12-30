import React, {
  useRef,
  useState,
  useEffect,
} from "react";

import {
  useParams,
  useNavigate,
  useLocation,
} from "react-router-dom";

import CameraFeed from "../components/CameraFeed";
import FaceDetector from "../components/FaceDetector";
import EyeTracker from "../components/EyeTracker";
import HeadPose from "../components/HeadPose";
import ObjectDetector from "../components/ObjectDetector";
import TabSwitchDetector from "../components/TabSwitchDetector";


import { useViolation } from "../context/ViolationContext";

import { db, auth } from "../firebase";

import {
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
} from "firebase/firestore";

export default function OnlineExam() {
  const { testId } = useParams();

  const navigate = useNavigate();

  const location = useLocation();

  const webcamRef = useRef(null);

  const {
    violations,

    faceDetected,
    setFaceDetected,

    faceLandmarks,
    setFaceLandmarks,

    addViolation,

    integrity,
  } = useViolation();

  const [test, setTest] = useState(
    location.state?.test || null
  );

  const [started, setStarted] =
    useState(false);

  const [submitting, setSubmitting] =
    useState(false);

  // ==============================
  // LOAD TEST
  // ==============================

  useEffect(() => {
    const loadTest = async () => {
      if (!testId) return;

      const snap = await getDoc(
        doc(db, "tests", testId)
      );

      if (snap.exists()) {
        setTest({
          id: snap.id,
          ...snap.data(),
        });
      }
    };

    loadTest();
  }, [testId]);

  // ==============================
  // OPEN GOOGLE FORM
  // ==============================

  const openGoogleForm = () => {
    if (test?.testLink) {
      window.open(
        test.testLink,
        "_blank"
      );
    }
  };

  // ==============================
  // INTEGRITY SCORE
  // ==============================

  const calculateIntegrity = () => {
    if (integrity) {
      return integrity.integrityScore;
    }

    let score = 100;

    violations.forEach((v) => {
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
          score -= 10;
          break;

        case "Tab Switched":
          score -= 10;
          break;

        default:
          break;
      }
    });

    return Math.max(score, 0);
  };
    // ==============================
  // START TEST
  // ==============================

  const startTest = async () => {
    if (!auth.currentUser) return;

    setStarted(true);

    await setDoc(
      doc(
        db,
        "examReports",
        `${testId}_${auth.currentUser.uid}`
      ),
      {
        testId,

        studentUid: auth.currentUser.uid,

        studentEmail:
          auth.currentUser.email,

        testName:
          test.testName ||
          test.examName,

        integrityScore: 100,

        violations: [],

        violationsCount: 0,

        status: "Running",

        startedAt: serverTimestamp(),
      }
    );

    setTimeout(() => {
      openGoogleForm();
    }, 1000);
  };

  // ==============================
  // SUBMIT TEST
  // ==============================

  const submitTest = async () => {
    if (!auth.currentUser) return;

    setSubmitting(true);

    const score =
      calculateIntegrity();

    const reportStatus =
      score >= 80
        ? "Normal"
        : score >= 50
        ? "Suspicious"
        : "High Risk";

    await setDoc(
      doc(
        db,
        "examReports",
        `${testId}_${auth.currentUser.uid}`
      ),
      {
        testId,

        studentUid:
          auth.currentUser.uid,

        studentEmail:
          auth.currentUser.email,

        testName:
          test.testName ||
          test.examName,

        integrityScore: score,

        violationsCount:
          violations.length,

        violations,

        reportStatus,

        status: "Submitted",

        submittedAt:
          serverTimestamp(),
      },
      {
        merge: true,
      }
    );

    alert(
      "Test submitted successfully."
    );

    navigate("/student");
  };
  return (
  <div
    style={{
      padding: "30px",
      maxWidth: "1200px",
      margin: "auto",
    }}
  >
    <h1>EduProof AI Online Proctoring</h1>

    {test && (
      <div
        className="glass"
        style={{
          padding: "20px",
          marginBottom: "20px",
        }}
      >
        <h2>{test.testName || test.examName}</h2>

        <p>
          Duration: {test.duration || 30} Minutes
        </p>

        {!started && (
          <button
            className="glass-btn"
            onClick={startTest}
          >
            Start Test
          </button>
        )}
      </div>
    )}

    {started && (
      <>
        {/* =======================
            CAMERA
        ======================== */}

        <CameraFeed ref={webcamRef} />

        {/* =======================
            AI DETECTORS
        ======================== */}

        <FaceDetector
          webcamRef={webcamRef}
          setFaceDetected={setFaceDetected}
          setFaceLandmarks={setFaceLandmarks}
          addViolation={addViolation}
        />

        <EyeTracker
          faceLandmarks={faceLandmarks}
          addViolation={addViolation}
        />

        <HeadPose
          faceLandmarks={faceLandmarks}
          addViolation={addViolation}
        />

        <ObjectDetector
          webcamRef={webcamRef}
          addViolation={addViolation}
        />

        <TabSwitchDetector
          addViolation={addViolation}
        />

        {/* =======================
            LIVE STATUS
        ======================== */}

        

        {/* =======================
            VIOLATIONS
        ======================== */}

        

        {/* =======================
            REPORT
        ======================== */}

        

        {/* =======================
            SUBMIT
        ======================== */}

        <button
          className="glass-btn"
          disabled={submitting}
          onClick={submitTest}
          style={{
            marginTop: "30px",
            width: "100%",
          }}
        >
          {submitting
            ? "Submitting..."
            : "Submit Test"}
        </button>
      </>
    )}
  </div>
);
}