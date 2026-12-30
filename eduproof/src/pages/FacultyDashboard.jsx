import React, { useEffect, useMemo, useState } from "react";

import { auth, db } from "../firebase";

import {
  collection,
  addDoc,
  query,
  where,
  onSnapshot,
  serverTimestamp,
  doc,
  getDoc,
  getDocs,
  updateDoc
} from "firebase/firestore";

import { analyzeAssignmentAI } from "../aiService";

import {
  initBlockchain,
  updateAIScoreOnChain,
  reviewOnBlockchain,
} from "../blockchainService";

import {
  initBadgeBlockchain,
  issueBadgeOnChain,
} from "../badgeService";

export default function FacultyDashboard() {

  // =========================
  // DATA
  // =========================

  const [requests, setRequests] = useState([]);
  const [students, setStudents] = useState([]);
  const [issuedBadges, setIssuedBadges] = useState([]);
  const [examReports, setExamReports] = useState([]);

  // =========================
  // BLOCKCHAIN
  // =========================

  const [blockchainReady, setBlockchainReady] = useState(false);

  // =========================
  // AI
  // =========================

  const [scanningId, setScanningId] = useState(null);
  const [expandedAI, setExpandedAI] = useState(null);
  // =========================
  // BADGE
  // =========================

  const [showBadgeModal, setShowBadgeModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [badgeTitle, setBadgeTitle] = useState("");
  const [badgeDescription, setBadgeDescription] = useState("");
  const [issuingBadge, setIssuingBadge] = useState(false);

  // =========================
  // BATCH
  // =========================

  const [showBatchModal, setShowBatchModal] = useState(false);
  const [selectedBatchStudent, setSelectedBatchStudent] = useState(null);
  const [batchIdInput, setBatchIdInput] = useState("");

  // =========================
  // CREATE TEST
  // =========================

  
  const [testName, setTestName] = useState("");
  const [testLink, setTestLink] = useState("");
  const [duration, setDuration] = useState("");

  // =========================
  // RESULT
  // =========================

  const [selectedReport, setSelectedReport] = useState(null);
  const [marks, setMarks] = useState("");
  const [comment, setComment] = useState("");
  const [result, setResult] = useState("PASS");

  const [batchTestId,setBatchTestId] = useState("");
const createBatchTest = async()=>{

const cleanBatchId = batchTestId.trim();


if(
!cleanBatchId ||
!testName ||
!testLink ||
!duration
){

alert("Fill all fields");
return;

}


try{


await addDoc(

collection(db,"tests"),

{

batchId: cleanBatchId,

testName: testName,

testLink: testLink,

duration: Number(duration),

status:"Active",

createdBy:auth.currentUser.uid,

createdAt:serverTimestamp()

}

);



alert("✅ Test assigned to batch");



setBatchTestId("");

setTestName("");

setTestLink("");

setDuration("");


}

catch(error){

console.log(error);

alert(
"Error creating test: "+error.message
);

}


};
  // =========================
  // UNIQUE BATCHS
  // =========================

  const batches = useMemo(() => {

    const map = {};

    students.forEach((student) => {

      if (!student.batchId) return;

      if (!map[student.batchId]) {
        map[student.batchId] = [];
      }

      map[student.batchId].push(student);

    });

    return Object.entries(map);

  }, [students]);

  // =========================
  // BLOCKCHAIN INITIALIZATION
  // =========================

  useEffect(() => {

    initBlockchain()
      .then(() => setBlockchainReady(true))
      .catch(() => setBlockchainReady(false));

    initBadgeBlockchain().catch(() => {});

  }, []);

  
  // =========================
  // STUDENTS
  // =========================

  useEffect(() => {

    const unsubscribe = onSnapshot(

      query(

        collection(db, "users"),

        where("role", "==", "student")

      ),

      (snapshot) => {

        setStudents(

          snapshot.docs.map((doc) => ({

            id: doc.id,

            ...doc.data(),

          }))

        );

      }

    );

    return () => unsubscribe();

  }, []);

  // =========================
  // BADGES
  // =========================

  useEffect(() => {

    const unsubscribe = onSnapshot(

      collection(db, "badges"),

      (snapshot) => {

        setIssuedBadges(

          snapshot.docs.map((doc) => ({

            id: doc.id,

            ...doc.data(),

          }))

        );

      }

    );

    return () => unsubscribe();

  }, []);
// =========================
// ASSIGNMENT REQUESTS
// =========================

useEffect(() => {

  const unsubscribe = onSnapshot(

    collection(db, "assignments"),

    (snapshot) => {

      setRequests(

        snapshot.docs.map((doc)=>({

          id: doc.id,

          ...doc.data(),

        }))

      );

    }

  );


  return ()=>unsubscribe();


}, []);
  // =========================
  // EXAM REPORTS
  // =========================

  useEffect(() => {

    const unsubscribe = onSnapshot(

      collection(db, "examReports"),

      (snapshot) => {

        setExamReports(

          snapshot.docs.map((doc) => ({

            id: doc.id,

            ...doc.data(),

          }))

        );

      }

    );

    return () => unsubscribe();

  }, []);
    // =========================
  // AI SCAN
  // =========================

  const runAIScan = async (
    id,
    fileURL,
    assignmentName,
    fileHash
  ) => {

    setScanningId(id);

    try {

      const aiResult = await analyzeAssignmentAI(
        fileURL,
        assignmentName
      );

      await updateDoc(
        doc(db, "assignments", id),
        {
          aiScore: aiResult.label,
          aiHighlights: aiResult.highlights,
          aiMessage: aiResult.message || "",
          status: "Pending Faculty",
        }
      );

      if (
  blockchainReady &&
  fileHash &&
  aiResult.label !== "AI Scan Failed"
) {

  await updateAIScoreOnChain(
    fileHash,
    aiResult.label
  );

}

    } catch (err) {

      await updateDoc(
        doc(db, "assignments", id),
        {
          aiScore: "AI Scan Failed",
          aiMessage: "AI Scan Failed",
          status: "Pending Faculty",
        }
      );

    }

    setScanningId(null);

  };

  // =========================
  // APPROVE / REJECT
  // =========================

  const handleAction = async (
    id,
    newStatus,
    fileHash
  ) => {

    await updateDoc(
      doc(db, "assignments", id),
      {
        status: newStatus,
        gradedAt: serverTimestamp(),
      }
    );

    if (blockchainReady && fileHash) {

      await reviewOnBlockchain(
        fileHash,
        newStatus
      );

    }

    if (newStatus === "Signed") {

      const req = requests.find(
        (r) => r.id === id
      );

      if (req) {

        setSelectedStudent(req);

        setBadgeTitle(
          "Assignment Completion Badge"
        );

        setBadgeDescription(
          `Successfully completed ${req.assignmentName}`
        );

        setShowBadgeModal(true);

      }

    } else {

      alert("Assignment Rejected");

    }

  };

  // =========================
  // ISSUE BADGE
  // =========================

  const handleIssueBadge = async () => {

    if (!selectedStudent) return;

    setIssuingBadge(true);

    try {

      const badgeId = `BADGE-${Date.now()}`;

      const facultyEmail =
        auth.currentUser?.email || "Faculty";

      const studentDocs = await getDocs(

        query(
          collection(db, "users"),
          where(
            "email",
            "==",
            selectedStudent.studentEmail
          )
        )

      );

      const studentData =
        studentDocs.empty
          ? null
          : studentDocs.docs[0].data();

      await addDoc(
  collection(db, "badges"),
  {
    badgeId,

    studentEmail:
      selectedStudent.studentEmail,

    studentUid:
      selectedStudent.studentUid,

    // Connect badge to this assignment
    assignmentId:
      selectedStudent.id,

    assignmentName:
      selectedStudent.assignmentName,

    batchId:
      studentData?.batchId || "",

    badgeType:
      "Assignment Completion",

    title:
      badgeTitle,

    description:
      badgeDescription,

    issuedBy:
      facultyEmail,

    issuedAt:
      serverTimestamp(),
  }
);

      await issueBadgeOnChain(
        badgeId,
        selectedStudent.studentEmail,
        selectedStudent.studentUid,
        "Assignment Completion",
        badgeTitle,
        badgeDescription,
        facultyEmail
      );

      alert("🏆 Badge Issued");

      setShowBadgeModal(false);
      setSelectedStudent(null);
      setBadgeTitle("");
      setBadgeDescription("");

    } catch (err) {

      alert(err.message);

    }

    setIssuingBadge(false);

  };
    // =========================
  // ASSIGN BATCH
  // =========================

  const handleAssignBatchId = async()=>{

  if(!selectedBatchStudent || !batchIdInput){

    alert("Enter Batch ID");
    return;

  }


  try{


    await updateDoc(

      doc(
        db,
        "users",
        selectedBatchStudent.id
      ),

      {

        batchId: batchIdInput

      }

    );


    alert("✅ Batch assigned successfully");


    setShowBatchModal(false);

    setSelectedBatchStudent(null);

    setBatchIdInput("");



  }
  catch(error){

    console.log(error);

    alert(
      "Batch assignment failed : "+error.message
    );

  }


};
  // =========================
  // CREATE TEST
  // =========================



  // =========================
  // VIEW REPORT
  // =========================

  const viewExamReport = (report) => {

    setSelectedReport(report);

  };

  // =========================
  // SAVE RESULT
  // =========================

  const saveEvaluation = async () => {

  if (!selectedReport) return;

  if (marks === "") {
    alert("Enter Marks");
    return;
  }

  try {

    await updateDoc(
      doc(db, "examReports", selectedReport.id),
      {
        status: "Evaluated",

        marks: Number(marks),

        result: result,

        teacherComment: comment,

        evaluatedBy:
          auth.currentUser.email,

        evaluatedAt:
          serverTimestamp()
      }
    );


    alert("✅ Evaluation Saved");


    setSelectedReport(null);
    setMarks("");
    setComment("");
    setResult("PASS");


  }
  catch(error){

    console.log(error);

    alert(error.message);

  }

};
  // =========================
  // JSX START
  // =========================

  return (

    <div
      className="container"
      style={{
        padding: "40px",
      }}
    >

      <h1 style={{ color: "white" }}>
        Faculty Dashboard
      </h1>
            {/* ========================= ASSIGNMENTS ========================= */}

      <div
        className="glass"
        style={{
          padding: "20px",
          marginTop: "30px",
        }}
      >

        <h2 style={{ color: "white" }}>
          📄 Assignment Requests ({requests.length})
        </h2>

        {requests.map((req) => (

          <div
            key={req.id}
            style={{
              border: "1px solid #334155",
              borderRadius: "10px",
              padding: "20px",
              marginTop: "20px",
              color: "white",
            }}
          >

            <h3>{req.assignmentName}</h3>

            <p>
              <b>Student :</b> {req.studentEmail}
            </p>

            <p>
              <b>Status :</b>{" "}
              <span
                style={{
                  color:
                    req.status === "Signed"
                      ? "#22c55e"
                      : req.status === "Rejected"
                      ? "#ef4444"
                      : "#facc15",
                }}
              >
                {req.status}
              </span>
            </p>

            <p>
              <b>AI Score :</b> {req.aiScore || "Not Scanned"}
            </p>
            {req.aiMessage && (
  <p>
    <b>AI Report:</b> {req.aiMessage}
  </p>
)}
{req.aiHighlights &&
 req.aiHighlights.length > 0 && (

  <div
    style={{
      marginTop: "15px",
      border: "1px solid #475569",
      borderRadius: "10px",
      overflow: "hidden"
    }}
  >

    {/* COLLAPSED HEADER */}

    <button
      onClick={() => {
        setExpandedAI(
          expandedAI === req.id
            ? null
            : req.id
        );
      }}
      style={{
        width: "100%",
        padding: "15px",
        background: "transparent",
        border: "none",
        color: "white",
        textAlign: "left",
        cursor: "pointer",
        fontSize: "16px",
        fontWeight: "bold"
      }}
    >

      🤖 AI Suspicious Sentences (
      {req.aiHighlights.length}
      )

      <span
        style={{
          float: "right"
        }}
      >
        {expandedAI === req.id
          ? "▲"
          : "▼"}
      </span>

    </button>


    {/* EXPANDED CONTENT */}

    {expandedAI === req.id && (

      <div
        style={{
          padding: "15px",
          borderTop: "1px solid #475569"
        }}
      >

        {req.aiHighlights.map(
  (item, index) => (

    <div
      key={index}
      style={{
        marginTop:
          index === 0
            ? "0"
            : "15px",

        padding: "15px",

        background:
          "rgba(127,29,29,0.25)",

        border:
          "1px solid #7f1d1d",

        borderRadius: "10px"
      }}
    >

      {/* SENTENCE NUMBER */}

      <p
        style={{
          color: "#fca5a5",
          fontWeight: "bold",
          marginTop: 0
        }}
      >
        Sentence {index + 1}
      </p>


      {/* SUSPICIOUS SENTENCE */}

      <p
        style={{
          color: "white",
          lineHeight: "1.6"
        }}
      >
        {item.text}
      </p>


      {/* =========================
          POSSIBLE SOURCE
      ========================= */}

      {item.source ? (

        <div
          style={{
            marginTop: "12px",
            padding: "12px",
            borderRadius: "8px",

            background:
              "rgba(15,23,42,0.85)",

            border:
              "1px solid #334155"
          }}
        >

          <p
            style={{
              color: "#4ade80",
              fontWeight: "bold",
              marginBottom: "8px"
            }}
          >
            🔍 Possible Source Found
          </p>


          {/* SOURCE TITLE */}

          <p
            style={{
              color: "white",
              margin: "5px 0"
            }}
          >
            📄{" "}
            <strong>
              {item.source.title}
            </strong>
          </p>


          {/* WEBSITE */}

          <p
            style={{
              margin: "8px 0"
            }}
          >
            🌐{" "}

            <a
              href={item.source.link}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                color: "#60a5fa",
                textDecoration: "underline",
                wordBreak: "break-all"
              }}
            >
              {item.source.displayLink}
            </a>

          </p>


          {/* SOURCE DESCRIPTION */}

          {item.source.snippet && (

            <p
              style={{
                color: "#94a3b8",
                fontSize: "13px",
                lineHeight: "1.5",
                marginTop: "8px"
              }}
            >
              {item.source.snippet}
            </p>

          )}

        </div>

      ) : (

        <div
          style={{
            marginTop: "12px",
            padding: "10px",
            borderRadius: "8px",
            background:
              "rgba(51,65,85,0.4)"
          }}
        >

          <p
            style={{
              color: "#94a3b8",
              margin: 0
            }}
          >
            🔍 No matching web source found
          </p>

        </div>

      )}

    </div>

  )
)}

      </div>

    )}

  </div>

)}
            <a
              href={req.fileURL}
              target="_blank"
              rel="noreferrer"
              style={{
                color: "#60a5fa",
              }}
            >
              View Assignment
            </a>

            <br />
            <br />

            {(!req.aiScore || req.aiScore === "Not Scanned" || req.aiScore === "AI Scan Failed") ? (

              <button
                className="glass-btn"
                disabled={scanningId === req.id}
                onClick={() =>
                  runAIScan(
                    req.id,
                    req.fileURL,
                    req.assignmentName,
                    req.fileHash
                  )
                }
              >
                {scanningId === req.id
                  ? "Scanning..."
                  : "🤖 Run AI Scan"}
              </button>

            ) : req.status === "Signed" ? (

              <>
                <button
                  className="glass-btn"
                  disabled
                  style={{
                    background: "#16a34a",
                    cursor: "default",
                  }}
                >
                  ✅ Approved
                </button>

                <button
                  className="glass-btn"
                  style={{
                    marginLeft: "10px",
                  }}
                  onClick={() => {
                    setSelectedStudent(req);
                    setBadgeTitle(
                      "Assignment Completion Badge"
                    );
                    setBadgeDescription(
                      `Successfully completed ${req.assignmentName}`
                    );
                    setShowBadgeModal(true);
                  }}
                >
                  🏆 Issue Badge
                </button>
              </>

            ) : req.status === "Rejected" ? (

              <button
                className="glass-btn"
                disabled
                style={{
                  background: "#dc2626",
                  cursor: "default",
                }}
              >
                ❌ Rejected
              </button>

            ) : (

              <>
                <button
                  className="glass-btn"
                  onClick={() =>
                    handleAction(
                      req.id,
                      "Signed",
                      req.fileHash
                    )
                  }
                >
                  ✅ Approve
                </button>

                <button
                  className="glass-btn"
                  style={{
                    marginLeft: "10px",
                  }}
                  onClick={() =>
                    handleAction(
                      req.id,
                      "Rejected",
                      req.fileHash
                    )
                  }
                >
                  ❌ Reject
                </button>
              </>

            )}
                        {/* ---------------- Badge Modal ---------------- */}

            {showBadgeModal &&
              selectedStudent &&
              selectedStudent.id === req.id && (

                <div
                  className="glass"
                  style={{
                    marginTop: "20px",
                    padding: "20px",
                    border: "1px solid #475569",
                    borderRadius: "10px",
                  }}
                >

                  <h3 style={{ color: "white" }}>
                    🏆 Issue Badge
                  </h3>

                  <input
                    type="text"
                    placeholder="Badge Title"
                    value={badgeTitle}
                    onChange={(e) =>
                      setBadgeTitle(e.target.value)
                    }
                    style={{
                      width: "100%",
                      padding: "10px",
                      marginTop: "10px",
                    }}
                  />

                  <br />
                  <br />

                  <textarea
                    rows={4}
                    placeholder="Badge Description"
                    value={badgeDescription}
                    onChange={(e) =>
                      setBadgeDescription(e.target.value)
                    }
                    style={{
                      width: "100%",
                      padding: "10px",
                    }}
                  />

                  <br />
                  <br />

                  <button
                    className="glass-btn"
                    disabled={issuingBadge}
                    onClick={handleIssueBadge}
                  >
                    {issuingBadge
                      ? "Issuing..."
                      : "🏆 Issue Badge"}
                  </button>

                  <button
                    className="glass-btn"
                    style={{
                      marginLeft: "10px",
                    }}
                    onClick={() => {
                      setShowBadgeModal(false);
                      setSelectedStudent(null);
                    }}
                  >
                    Cancel
                  </button>

                </div>

              )}

          </div>

        ))}

      </div>

      {/* ========================= END ASSIGNMENTS ========================= */}
{/* ========================= STUDENTS ========================= */}

<div
  className="glass"
  style={{
    padding: "20px",
    marginTop: "30px",
  }}
>

<h2 style={{ color:"white" }}>
  👨‍🎓 Students ({students.length})
</h2>


{/* ================= BATCH TEST CREATION ================= */}

<div
  style={{
    border:"1px solid #475569",
    padding:"20px",
    borderRadius:"10px",
    marginTop:"20px",
    color:"white"
  }}
>

<h3>
  📝 Create Test For Batch
</h3>


<input
type="text"
placeholder="Enter Batch ID"
value={batchTestId}
onChange={(e)=>setBatchTestId(e.target.value)}
style={{
 width:"100%",
 padding:"10px"
}}
/>


<br/><br/>


<input
type="text"
placeholder="Test Name"
value={testName}
onChange={(e)=>setTestName(e.target.value)}
style={{
 width:"100%",
 padding:"10px"
}}
/>


<br/><br/>


<input
type="text"
placeholder="Google Form / Exam Link"
value={testLink}
onChange={(e)=>setTestLink(e.target.value)}
style={{
 width:"100%",
 padding:"10px"
}}
/>


<br/><br/>


<input
type="number"
placeholder="Duration (Minutes)"
value={duration}
onChange={(e)=>setDuration(e.target.value)}
style={{
 width:"100%",
 padding:"10px"
}}
/>


<br/><br/>


<button
className="glass-btn"
onClick={createBatchTest}
>
📤 Assign Test To Batch
</button>


</div>


{/* ================= STUDENT LIST ================= */}


{students.map((student)=>(


<div
key={student.id}
style={{
border:"1px solid #334155",
borderRadius:"10px",
padding:"20px",
marginTop:"20px",
color:"white"
}}
>


<h3>
{student.email}
</h3>


<p>
<b>Batch :</b>{" "}
{student.batchId || "Not Assigned"}
</p>



<button
className="glass-btn"
onClick={()=>{
setSelectedBatchStudent(student);
setBatchIdInput(student.batchId || "");
setShowBatchModal(true);
}}
>
📌 Assign Batch
</button>




{/* ---------- Assign Batch Popup ---------- */}


{showBatchModal &&
selectedBatchStudent &&
selectedBatchStudent.id===student.id && (


<div
className="glass"
style={{
marginTop:"20px",
padding:"20px",
border:"1px solid #475569",
borderRadius:"10px"
}}
>


<h3 style={{color:"white"}}>
📌 Assign Batch
</h3>



<input
type="text"
value={batchIdInput}
onChange={(e)=>setBatchIdInput(e.target.value)}
placeholder="Enter Batch ID"
style={{
width:"100%",
padding:"10px"
}}
/>



<br/><br/>


<button
className="glass-btn"
onClick={handleAssignBatchId}
>
Save Batch
</button>



<button
className="glass-btn"
style={{
marginLeft:"10px"
}}
onClick={()=>{
setShowBatchModal(false);
setSelectedBatchStudent(null);
}}
>
Cancel
</button>


</div>


)}


</div>


))}



</div>


{/* ========================= END STUDENTS ========================= */}   {/* ========================= EXAM REPORTS ========================= */}

      <div
        className="glass"
        style={{
          padding: "20px",
          marginTop: "30px",
        }}
      >

        <h2 style={{ color: "white" }}>
          📝 Exam Reports ({examReports.length})
        </h2>

        {examReports.map((report) => (

          <div
            key={report.id}
            style={{
              border: "1px solid #334155",
              borderRadius: "10px",
              padding: "20px",
              marginTop: "20px",
              color: "white",
            }}
          >

            <p>
              <b>Student :</b>{" "}
              {report.studentEmail ||
                report.email ||
                report.studentUid}
            </p>

            <p>
              <b>Test :</b>{" "}
              {report.testName || "N/A"}
            </p>

            <p>
              <b>Integrity Score :</b>{" "}
              {report.integrityScore}%
            </p>

            <p>
              <b>Status :</b>{" "}
              {report.status}
            </p>

            <button
  className="glass-btn"
  onClick={() => {
    viewExamReport(report);

    setMarks("");

    setComment("");

    setResult("PASS");
  }}
>
  📊 AI Proctoring Report
</button>

            {selectedReport &&
              selectedReport.id === report.id && (

                <div
                  className="glass"
                  style={{
                    marginTop: "20px",
                    padding: "20px",
                    border: "1px solid #475569",
                    borderRadius: "10px",
                  }}
                >

                  <h3 style={{ color: "white" }}>
  📊 AI Proctoring Report
</h3>

<hr />

<p>
  <b>Student :</b>{" "}
  {selectedReport.studentEmail}
</p>

<p>
  <b>Test :</b>{" "}
  {selectedReport.testName}
</p>

<p>
  <b>Started :</b>{" "}
  {selectedReport.startedAt?.toDate
    ? selectedReport.startedAt
        .toDate()
        .toLocaleString()
    : "N/A"}
</p>

<p>
  <b>Submitted :</b>{" "}
  {selectedReport.submittedAt?.toDate
    ? selectedReport.submittedAt
        .toDate()
        .toLocaleString()
    : "N/A"}
</p>

<p>
  <b>Integrity Score :</b>{" "}
  <span
    style={{
      color:
        selectedReport.integrityScore >= 80
          ? "#22c55e"
          : selectedReport.integrityScore >= 50
          ? "#facc15"
          : "#ef4444",
      fontWeight: "bold",
      fontSize: "18px",
    }}
  >
    {selectedReport.integrityScore}%
  </span>
</p>

<p>
  <b>AI Risk :</b>{" "}
  <span
    style={{
      color:
        selectedReport.reportStatus ===
        "Normal"
          ? "#22c55e"
          : selectedReport.reportStatus ===
            "Suspicious"
          ? "#facc15"
          : "#ef4444",
      fontWeight: "bold",
    }}
  >
    {selectedReport.reportStatus}
  </span>
</p>

<p>
  <b>Total Violations :</b>{" "}
  {selectedReport.violationsCount}
</p>

<hr />

<h4 style={{ color: "white" }}>
  🚨 Violation Timeline
</h4>
<hr />


{selectedReport.violations &&
selectedReport.violations.length > 0 ? (

  <div
    style={{
      maxHeight: "300px",
      overflowY: "auto",
      border: "1px solid #475569",
      borderRadius: "10px",
      padding: "15px",
      marginBottom: "20px",
      background: "#0f172a",
    }}
  >

    {selectedReport.violations.map(
      (violation, index) => (

        <div
          key={index}
          style={{
            borderBottom:
              "1px solid #334155",
            paddingBottom: "12px",
            marginBottom: "12px",
          }}
        >

          <h4
            style={{
              color: "#60a5fa",
              marginBottom: "10px",
            }}
          >
            Violation {index + 1}
          </h4>

          <p>
            <b>Type :</b>{" "}
            {violation.type}
          </p>

          <p>
            <b>Time :</b>{" "}
            {violation.time}
          </p>

          <p>
            <b>Severity :</b>{" "}
            <span
              style={{
                color:
                  violation.severity ===
                  "critical"
                    ? "#ef4444"
                    : violation.severity ===
                      "high"
                    ? "#f97316"
                    : violation.severity ===
                      "medium"
                    ? "#facc15"
                    : "#22c55e",
                fontWeight: "bold",
              }}
            >
              {violation.severity}
            </span>
          </p>

          {violation.confidence !==
            null &&
            violation.confidence !==
              undefined && (
              <p>
                <b>Confidence :</b>{" "}
                {(
                  violation.confidence *
                  100
                ).toFixed(1)}
                %
              </p>
            )}

          {violation.details && (
            <p>
              <b>Details :</b>{" "}
              {violation.details}
            </p>
          )}

        </div>
      )
    )}

  </div>

) : (

  <div
    style={{
      padding: "15px",
      borderRadius: "10px",
      background: "#052e16",
      color: "#86efac",
      marginBottom: "20px",
    }}
  >
    ✅ No AI violations detected during the exam.
  </div>

)}

<hr />

<h3 style={{ color: "white" }}>
  📝 Teacher Evaluation
</h3>
                  <input
  type="number"
  placeholder="Enter Marks"
  value={marks}
  onChange={(e) => setMarks(e.target.value)}
  style={{
    width: "100%",
    padding: "12px",
    borderRadius: "8px",
    marginTop: "10px",
  }}
/>

<br />
<br />

<select
  value={result}
  onChange={(e) => setResult(e.target.value)}
  style={{
    width: "100%",
    padding: "12px",
    borderRadius: "8px",
  }}
>
  <option value="PASS">
    PASS
  </option>

  <option value="FAIL">
    FAIL
  </option>

  <option value="CHEATING SUSPECTED">
    CHEATING SUSPECTED
  </option>
</select>

<br />
<br />

<textarea
  rows={5}
  placeholder="Teacher Comments"
  value={comment}
  onChange={(e) => setComment(e.target.value)}
  style={{
    width: "100%",
    padding: "12px",
    borderRadius: "8px",
    resize: "vertical",
  }}
/>

<br />
<br />

                  <br />
                  <br />

                  

                  <br />
                  <br />

                  <button
  className="glass-btn"
  onClick={saveEvaluation}
>
  💾 Save Evaluation
</button>

                  <button
                    className="glass-btn"
                    style={{
                      marginLeft: "10px",
                    }}
                    onClick={() =>
                      setSelectedReport(null)
                    }
                  >
                   Close
                  </button>

                </div>

              )}

          </div>

        ))}

      </div>
          </div>

  );

}