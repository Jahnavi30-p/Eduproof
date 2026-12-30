import {
  doc,
  setDoc,
  updateDoc,
  arrayUnion,
  serverTimestamp,
} from "firebase/firestore";

import { db } from "../firebase";


const REPORT_ID = "currentExam";


// Create report when exam starts
export async function createReport() {

  try {

    await setDoc(
      doc(db, "examReports", REPORT_ID),
      {
        examName: "EduProof AI Online Exam",

        totalViolations: 0,

        integrityScore: 100,

        status: "Normal",

        violations: [],

        createdAt: serverTimestamp(),
      }
    );


    console.log("✅ Live Report Created");


  } catch(error){

    console.error(
      "❌ Create Report Error:",
      error
    );

  }

}





// Update report whenever violation occurs
export async function addLiveViolation(
  violation,
  score,
  status
){

  try {


    const reportRef =
      doc(
        db,
        "examReports",
        REPORT_ID
      );



    await updateDoc(
      reportRef,
      {

        violations:
          arrayUnion(violation),


        totalViolations:
          score.totalViolations,


        integrityScore:
          score.integrityScore,


        status:
          status,


        updatedAt:
          serverTimestamp()

      }
    );



    console.log(
      "✅ Firebase Live Updated"
    );


  }
  catch(error){

    console.error(
      "❌ Live Update Error:",
      error
    );

  }

}