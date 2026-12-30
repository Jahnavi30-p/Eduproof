import React, { useEffect, useState } from "react";
import { auth, db } from "../firebase";
import {
  collection,
  query,
  where,
  onSnapshot,
} from "firebase/firestore";

export default function StudentTests() {
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let unsubscribe;

    const loadTests = async () => {
      const user = auth.currentUser;

      if (!user) {
        setLoading(false);
        return;
      }

      unsubscribe = onSnapshot(
        query(
          collection(db, "users"),
          where("email", "==", user.email)
        ),
        (userSnapshot) => {
          if (userSnapshot.empty) {
            setLoading(false);
            return;
          }

          const student = userSnapshot.docs[0].data();
          const batchId = student.batchId;

          if (!batchId) {
            setTests([]);
            setLoading(false);
            return;
          }

          onSnapshot(
            query(
              collection(db, "tests"),
              where("batchId", "==", batchId)
            ),
            (testSnapshot) => {
              setTests(
                testSnapshot.docs.map((doc) => ({
                  id: doc.id,
                  ...doc.data(),
                }))
              );
              setLoading(false);
            }
          );
        }
      );
    };

    loadTests();

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, []);

  if (loading) {
    return (
      <div className="container" style={{ padding: "40px" }}>
        <h2 style={{ color: "white" }}>Loading Tests...</h2>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: "40px" }}>
      <h1 style={{ color: "white" }}>
        📝 My Assigned Tests
      </h1>

      {tests.length === 0 ? (
        <div
          className="glass"
          style={{
            marginTop: "30px",
            padding: "20px",
            color: "white",
          }}
        >
          No Test Assigned Yet.
        </div>
      ) : (
        tests.map((test) => (
          <div
            key={test.id}
            className="glass"
            style={{
              marginTop: "25px",
              padding: "20px",
              borderRadius: "10px",
              color: "white",
            }}
          >
            <h3>{test.testName}</h3>

            <p>
              <b>Batch :</b> {test.batchId}
            </p>

            <p>
              <b>Duration :</b> {test.duration} Minutes
            </p>

            <p>
              <b>Status :</b> {test.status}
            </p>

            <button
              className="glass-btn"
              onClick={() =>
                window.location.href = `/online-exam/${test.id}`
              }
            >
              🚀 Start Exam
            </button>
          </div>
        ))
      )}
    </div>
  );
}