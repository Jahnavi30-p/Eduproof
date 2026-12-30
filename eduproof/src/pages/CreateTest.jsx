import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

import { db, auth } from "../firebase";

import {
  collection,
  addDoc,
  serverTimestamp
} from "firebase/firestore";

export default function CreateTest() {

  const { batchId } = useParams();
  const navigate = useNavigate();

  const [testName, setTestName] = useState("");
  const [subject, setSubject] = useState("");
  const [duration, setDuration] = useState("30");

  const [questions, setQuestions] = useState([
    {
      question: "",
      option1: "",
      option2: "",
      option3: "",
      option4: "",
      answer: "1"
    }
  ]);

  const addQuestion = () => {

    setQuestions([
      ...questions,
      {
        question: "",
        option1: "",
        option2: "",
        option3: "",
        option4: "",
        answer: "1"
      }
    ]);

  };

  const handleChange = (index, field, value) => {

    const updated = [...questions];
    updated[index][field] = value;
    setQuestions(updated);

  };

  const saveTest = async () => {

    if (!testName) {
      alert("Enter Test Name");
      return;
    }

    try {

      await addDoc(collection(db, "tests"), {

        testName,
        subject,
        duration: Number(duration),

        batchId,

        createdBy: auth.currentUser.email,

        questions,

        createdAt: serverTimestamp()

      });

      alert("✅ Test Created Successfully");

      navigate("/faculty");

    } catch (err) {

      alert(err.message);

    }

  };

  return (

    <div
      className="container"
      style={{ padding: "40px" }}
    >

      <h1 style={{ color: "white" }}>
        📝 Create Test
      </h1>

      <h3 style={{ color: "#94a3b8" }}>
        Batch : {batchId}
      </h3>

      <br />

      <input
        placeholder="Test Name"
        value={testName}
        onChange={(e) => setTestName(e.target.value)}
      />

      <br /><br />

      <input
        placeholder="Subject"
        value={subject}
        onChange={(e) => setSubject(e.target.value)}
      />

      <br /><br />

      <input
        type="number"
        placeholder="Duration (Minutes)"
        value={duration}
        onChange={(e) => setDuration(e.target.value)}
      />

      <br /><br />

      <h2 style={{ color: "white" }}>
        Questions
      </h2>

      {

        questions.map((q, index) => (

          <div
            key={index}
            className="glass"
            style={{
              padding: "20px",
              marginTop: "20px"
            }}
          >

            <input
              placeholder={`Question ${index + 1}`}
              value={q.question}
              onChange={(e) =>
                handleChange(index, "question", e.target.value)
              }
            />

            <br /><br />

            <input
              placeholder="Option 1"
              value={q.option1}
              onChange={(e) =>
                handleChange(index, "option1", e.target.value)
              }
            />

            <br /><br />

            <input
              placeholder="Option 2"
              value={q.option2}
              onChange={(e) =>
                handleChange(index, "option2", e.target.value)
              }
            />

            <br /><br />

            <input
              placeholder="Option 3"
              value={q.option3}
              onChange={(e) =>
                handleChange(index, "option3", e.target.value)
              }
            />

            <br /><br />

            <input
              placeholder="Option 4"
              value={q.option4}
              onChange={(e) =>
                handleChange(index, "option4", e.target.value)
              }
            />

            <br /><br />

            <label style={{ color: "white" }}>
              Correct Option
            </label>

            <br />

            <select
              value={q.answer}
              onChange={(e) =>
                handleChange(index, "answer", e.target.value)
              }
            >
              <option value="1">Option 1</option>
              <option value="2">Option 2</option>
              <option value="3">Option 3</option>
              <option value="4">Option 4</option>
            </select>

          </div>

        ))

      }

      <br />

      <button
        className="glass-btn"
        onClick={addQuestion}
      >
        ➕ Add Question
      </button>

      <button
        className="glass-btn"
        style={{ marginLeft: "10px" }}
        onClick={saveTest}
      >
        ✅ Publish Test
      </button>

    </div>

  );

}