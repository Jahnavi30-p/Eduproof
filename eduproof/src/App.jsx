import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import "./index.css";

import Navbar from "./components/Navbar";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Signup from "./pages/Signup";

import StudentDashboard from "./pages/StudentDashboard";
import FacultyDashboard from "./pages/FacultyDashboard";

import Verify from "./pages/Verify";
import BadgeVerify from "./pages/BadgeVerify";

import OnlineExam from "./pages/OnlineExam";
import ExamResult from "./pages/ExamResult";
import StudentResult from "./pages/StudentResult";
import CreateTest from "./pages/CreateTest";
import StudentTests from "./pages/StudentTests";
import AIExam from "./pages/AIExam";
function App() {
  return (
    <Router>
      <Navbar />

      <Routes>

        {/* ================= HOME ================= */}

        <Route
          path="/"
          element={<Home />}
        />

        {/* ================= AUTH ================= */}

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/signup"
          element={<Signup />}
        />

        {/* ================= DASHBOARDS ================= */}

        <Route
          path="/student"
          element={<StudentDashboard />}
        />

        <Route
          path="/faculty"
          element={<FacultyDashboard />}
        />

        {/* ================= TESTS ================= */}

        <Route
          path="/student-tests"
          element={<StudentTests />}
        />

        <Route
          path="/create-test"
          element={<CreateTest />}
        />

        {/* ================= ONLINE EXAM ================= */}

        <Route
          path="/exam/:testId"
          element={<OnlineExam />}
        />
         {/* ================= AI PROCTORED EXAM ================= */}

<Route
path="/ai-exam/:testId"
element={<OnlineExam/>}
/>

        {/* ================= RESULTS ================= */}

        <Route
          path="/exam-result/:testId"
          element={<ExamResult />}
        />
        <Route
  path="/student-result/:testId"
  element={<StudentResult/>}
/>
        {/* ================= VERIFICATION ================= */}

        <Route
          path="/verify"
          element={<Verify />}
        />

        <Route
          path="/badge-verify"
          element={<BadgeVerify />}
        />

        <Route
          path="/badge-verify/:badgeId"
          element={<BadgeVerify />}
        />

      </Routes>
    </Router>
  );
}

export default App;