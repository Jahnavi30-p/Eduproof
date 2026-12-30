import {
  collection,
  addDoc,
  serverTimestamp
} from "firebase/firestore";

import { db } from "../firebase";

// Create Exam
export const createExam = async (
  studentUid,
  studentEmail,
  examName
) => {
  return await addDoc(collection(db, "exams"), {
    studentUid,
    studentEmail,
    examName,

    status: "Running",

    startedAt: serverTimestamp(),

    violations: 0,

    submitted: false
  });
};

// Save Violation
export const saveViolation = async (
  studentUid,
  studentEmail,
  type,
  description,
  screenshot = ""
) => {
  return await addDoc(collection(db, "violations"), {
    studentUid,
    studentEmail,

    type,

    description,

    screenshot,

    time: serverTimestamp()
  });
};

// Save Exam Result
export const saveExamResult = async (
  studentUid,
  studentEmail,
  examName,
  totalViolations,
  status
) => {
  return await addDoc(collection(db, "examResults"), {
    studentUid,

    studentEmail,

    examName,

    totalViolations,

    status,

    submittedAt: serverTimestamp()
  });
};