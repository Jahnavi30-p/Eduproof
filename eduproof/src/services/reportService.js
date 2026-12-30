import { 
  collection,
  addDoc,
  serverTimestamp
} from "firebase/firestore";

import { db } from "../firebase";



export async function saveProctoringReport(report){

  try{

    const docRef = await addDoc(
      collection(db,"examReports"),
      {
        ...report,
        createdAt: serverTimestamp()
      }
    );


    console.log(
      "✅ Report saved to Firebase:",
      docRef.id
    );


    return docRef.id;


  }
  catch(error){

    console.error(
      "❌ Firebase Report Error:",
      error
    );

    throw error;

  }

}