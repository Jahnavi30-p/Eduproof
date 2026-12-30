import React, { useEffect, useState } from "react";

import { auth, db } from "../firebase";

import {
  collection,
  query,
  where,
  getDocs
} from "firebase/firestore";

import { useParams } from "react-router-dom";

export default function StudentResult() {

  const { testId } = useParams();

  const [result, setResult] = useState(null);

  const [loading, setLoading] = useState(true);

  useEffect(() => {

    const loadResult = async () => {

      if (!auth.currentUser) return;

      try {

        const q = query(

         collection(db, "examReports"),

          where(
            "studentUid",
            "==",
            auth.currentUser.uid
          ),

          where(
            "testId",
            "==",
            testId
          )

        );

        const snapshot = await getDocs(q);

        if (!snapshot.empty) {

          setResult({

            id: snapshot.docs[0].id,

            ...snapshot.docs[0].data()

          });

        }

      }

      catch (error) {

        console.log(error);

      }

      setLoading(false);

    };

    loadResult();

  }, [testId]);

  if (loading) {

    return (

      <div
        className="container"
        style={{
          padding: "40px"
        }}
      >

        <h2>Loading...</h2>

      </div>

    );

  }

  return (

    <div
      className="container"
      style={{
        padding: "40px"
      }}
    >

      <h1>
        Test Result
      </h1>

      {!result ? (

        <div
          className="glass"
          style={{
            padding: "20px",
            marginTop: "20px"
          }}
        >

          <h2>
            Result not available yet
          </h2>

          <p>
            Your teacher has not evaluated this test yet.
          </p>

        </div>

      ) : (

        <div
          className="glass"
          style={{
            padding: "20px",
            marginTop: "20px"
          }}
        >

          <h2>
            {result.testName}
          </h2>

          <hr />

          <p>

            <strong>Marks :</strong>{" "}

            {result.marks}

          </p>

          <p>

            <strong>Status :</strong>{" "}

            <span
              style={{
                color:
                  result.result === "PASS"
                    ? "#22c55e"
                    : result.result === "FAIL"
                    ? "#ef4444"
                    : "#facc15",
                fontWeight: "bold"
              }}
            >

              {result.result}

            </span>

          </p>

          <p>

            <strong>Teacher Comment :</strong>

          </p>

          <div
            style={{
              background: "#1e293b",
              padding: "12px",
              borderRadius: "8px",
              marginBottom: "20px"
            }}
          >

            {result.teacherComment
              ? result.teacherComment
              : "No comment added."}

          </div>

          <p>

            <strong>Evaluated By :</strong>{" "}

            {result.evaluatedBy}

          </p>

          <p>

            <strong>Evaluated On :</strong>{" "}

            {result.evaluatedAt?.toDate
  ? result.evaluatedAt
      .toDate()
      .toLocaleString()
  : "N/A"}

          </p>

        </div>

      )}

    </div>

  );

}