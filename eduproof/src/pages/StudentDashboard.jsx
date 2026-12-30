import React, { useState, useEffect, useRef } from "react";

import { auth, db } from "../firebase";
import { useNavigate } from "react-router-dom";
import {
  collection,
  addDoc,
  query,
  where,
  onSnapshot,
  serverTimestamp,
  doc,
  getDoc
} from "firebase/firestore";


import CryptoJS from "crypto-js";

import {
  submitToBlockchain,
  initBlockchain
} from "../blockchainService";

import {
  QRCodeCanvas
} from "qrcode.react";

import {
  onAuthStateChanged
} from "firebase/auth";

export default function StudentDashboard(){


  const [selectedFile,setSelectedFile] = useState(null);

  const [docs,setDocs] = useState([]);

  const [loading,setLoading] = useState(false);


  const [blockchainReady,setBlockchainReady] = useState(false);


  const [badges,setBadges] = useState([]);

  const [selectedBadge,setSelectedBadge] = useState(null);
  const [expandedBadge, setExpandedBadge] = useState(null);
  const navigate = useNavigate();

  // Existing Batch ID
  const [batchId,setBatchId] = useState(null);



  // NEW: Assigned Exams
  const [tests,setTests] = useState([]);

  const [completedTests,setCompletedTests] = useState([]);


  const fileInputRef = useRef(null);



  const PINATA_JWT =
  "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySW5mb3JtYXRpb24iOnsiaWQiOiIwZjRiODUzYy02OTYwLTQwODUtYTRjYi1hYjc5MDNkZTkwMjQiLCJlbWFpbCI6ImJwOTE0ODE4NEBnbWFpbC5jb20iLCJlbWFpbF92ZXJpZmllZCI6dHJ1ZSwicGluX3BvbGljeSI6eyJyZWdpb25zIjpbeyJkZXNpcmVkUmVwbGljYXRpb25Db3VudCI6MSwiaWQiOiJGUkExIn0seyJkZXNpcmVkUmVwbGljYXRpb25Db3VudCI6MSwiaWQiOiJOWUMxIn1dLCJ2ZXJzaW9uIjoxfSwibWZhX2VuYWJsZWQiOmZhbHNlLCJzdGF0dXMiOiJBQ1RJVkUifSwiYXV0aGVudGljYXRpb25UeXBlIjoic2NvcGVkS2V5Iiwic2NvcGVkS2V5S2V5IjoiMDM5OTgwMDkxMzM4YjAwNTk0ODYiLCJzY29wZWRLZXlTZWNyZXQiOiI0NGFjZTAzYzkzMGZkOTIzYzc2NmU4MjBkM2U1NTliOTllZjU1YzM1YmM1MmRkNTI4MjIxMjkzZDZkZDFjZWM0IiwiZXhwIjoxODE1MTU3MjYyfQ.uLlVCzuwt9iNlGDIhgaixCxze0VYFUaf2thcRDfsNeM"
  ;




  const getVerifyURL = (badgeId)=>{

    return `${window.location.origin}/badge-verify/${badgeId}`;

  };

// ==============================
// Download Badge QR
// ==============================

const handleDownloadQR = (badgeId) => {

  const canvas = document.getElementById(
    `qr-${badgeId}`
  );

  if (canvas) {

    const url = canvas.toDataURL("image/png");

    const link = document.createElement("a");

    link.download = `badge-${badgeId}.png`;

    link.href = url;

    link.click();

  }

};

useEffect(()=>{

if(!auth.currentUser)
return;


const q=query(

collection(db,"examReports"),

where(
"studentUid",
"==",
auth.currentUser.uid
)
);


const unsubscribe=onSnapshot(q,(snapshot)=>{


setCompletedTests(

snapshot.docs.map(doc=>({

id:doc.id,
...doc.data()

}))

);


});


return ()=>unsubscribe();


},[]);


  // Blockchain init

  useEffect(()=>{


    initBlockchain()

    .then(()=>{

      setBlockchainReady(true);

    })

    .catch(()=>{

      setBlockchainReady(false);

    });



  },[]);







  // Get Student Batch ID

  useEffect(()=>{


const unsubscribe = onAuthStateChanged(
auth,
async(user)=>{


if(!user)
return;



const userDoc = await getDoc(

doc(
db,
"users",
user.uid
)

);



if(userDoc.exists()){


const data = userDoc.data();


console.log(
"Student Data:",
data
);


setBatchId(
data.batchId || null
);


}


}


);



return ()=>unsubscribe();


},[]);
  // ==============================
  // Fetch Teacher Assigned Exams
  // ==============================


  useEffect(()=>{


    if(!batchId)
      return;



    const q = query(

      collection(db,"tests"),


      where(
        "batchId",
        "==",
        batchId.trim()
      ),


      where(
        "status",
        "==",
        "Active"
      )


    );




    const unsubscribe =
    onSnapshot(q,(snapshot)=>{


      setTests(

        snapshot.docs.map((d)=>(

          {
            id:d.id,
            ...d.data()
          }

        ))

      );


    });



    return ()=>unsubscribe();



  },[batchId]);







  // ==============================
  // Existing Assignments
  // ==============================


  useEffect(()=>{


    if(!auth.currentUser)
      return;



    const q=query(

      collection(db,"assignments"),

      where(
        "studentUid",
        "==",
        auth.currentUser.uid
      )

    );



    const unsubscribe =
    onSnapshot(q,(snapshot)=>{


      setDocs(

        snapshot.docs.map((d)=>(

          {
            id:d.id,
            ...d.data()
          }

        ))

      );


    });



    return ()=>unsubscribe();



  },[]);







  // ==============================
  // Existing Badges
  // ==============================


  useEffect(()=>{


    if(!auth.currentUser)
      return;



    const q=query(

      collection(db,"badges"),

      where(
        "studentUid",
        "==",
        auth.currentUser.uid
      )

    );



    const unsubscribe =
    onSnapshot(q,(snapshot)=>{


      setBadges(

        snapshot.docs.map((d)=>(

          {
            id:d.id,
            ...d.data()
          }

        ))

      );


    });



    return ()=>unsubscribe();



  },[]);
  



// ==============================
// Assignment Upload
// ==============================


const handleUpload = async()=>{


  if(!selectedFile){

    alert("Please select file");

    return;

  }



  if(!auth.currentUser){

    alert("User not logged in");

    return;

  }




  setLoading(true);



  try{


    const formData =
    new FormData();


    formData.append(
      "file",
      selectedFile
    );



    const response =
    await fetch(

      "https://api.pinata.cloud/pinning/pinFileToIPFS",

      {

        method:"POST",

        headers:{

          Authorization:
          PINATA_JWT

        },

        body:formData

      }

    );




    if(!response.ok){

      throw new Error(
        "IPFS upload failed"
      );

    }





    const pinataData =
    await response.json();




   const ipfsURL =
  `https://green-past-wolverine-11.mypinata.cloud/ipfs/${pinataData.IpfsHash}?download=true`;




    const reader =
    new FileReader();



    reader.onload =
    async(event)=>{



      const hash =
      CryptoJS
      .SHA256(

        CryptoJS.lib.WordArray.create(
          event.target.result
        )

      )
      .toString();






      await addDoc(

        collection(
          db,
          "assignments"
        ),

        {


          studentEmail:
          auth.currentUser.email,


          studentUid:
          auth.currentUser.uid,


          assignmentName:
          selectedFile.name,


          fileHash:
          hash,


          ipfsHash:
          pinataData.IpfsHash,


          fileURL:
          ipfsURL,


          status:
          "Needs AI Scan",


          aiScore:
          "Not Scanned",


          timestamp:
          serverTimestamp()


        }


      );






      if(blockchainReady){


        await submitToBlockchain(

          auth.currentUser.email,

          selectedFile.name,

          hash,

          pinataData.IpfsHash

        );


      }





      alert(
        "✅ Assignment uploaded successfully"
      );



      setSelectedFile(null);



      if(fileInputRef.current){

        fileInputRef.current.value="";

      }




    };




    reader.readAsArrayBuffer(
      selectedFile
    );



  }

  catch(error){


    alert(
      "Upload Error : "+error.message
    );


  }


  finally{


    setLoading(false);


  }


};







// ==============================
// Start Exam
// ==============================
const startExam=async(test)=>{


if(!auth.currentUser)
return;



await addDoc(

collection(db,"examAttempts"),

{


studentId:
auth.currentUser.uid,


studentEmail:
auth.currentUser.email,


testId:
test.id,


testName:
test.testName,


batchId:
test.batchId,


testLink:
test.testLink,


status:
"Started",


startedAt:
serverTimestamp()


}

);



navigate(`/ai-exam/${test.id}`,{
 state:{
  test:test
 }
});



};






// ==============================
// Logout
// ==============================


const logout=()=>{


  auth.signOut();


  window.location.href="/login";


};
return (

<div
className="container"
style={{
padding:"40px"
}}
>


{/* HEADER */}

<div
style={{
display:"flex",
justifyContent:"space-between",
alignItems:"center"
}}
>


<h1>
Student Dashboard
</h1>


<div>

<button
className="glass-btn"
onClick={()=>{
window.location.href="/student-result";
}}
style={{
marginRight:"10px"
}}
>
📊 View Results
</button>



<button
className="glass-btn"
onClick={logout}
>
Logout
</button>

</div>


</div>





{/* STUDENT DETAILS */}

<div
className="glass"
style={{
padding:"20px",
marginTop:"20px"
}}
>


<h3>
Student Details
</h3>


<p>
Email :
{" "}
{auth.currentUser?.email}
</p>



<p>
Batch ID :

{" "}

<span
style={{
background:"#2563eb",
padding:"5px 15px",
borderRadius:"20px",
color:"white"
}}
>

{batchId || "Not Assigned"}

</span>

</p>


</div>









{/* ==========================
 ASSIGNED TESTS
========================== */}


<div
className="glass"
style={{
padding:"20px",
marginTop:"30px"
}}
>


<h2>
📝 Assigned Tests
</h2>



{

tests.length===0 ?

<p>
No test assigned by faculty.
</p>


:


tests.map(test=>(


<div
key={test.id}

style={{
border:"1px solid #334155",
padding:"20px",
borderRadius:"10px",
marginTop:"15px"
}}
>


<h3>
{test.testName}
</h3>


<p>
Duration :
{" "}
{test.duration || "30"} minutes
</p>


<p>
Batch :
{test.batchId}
</p>




{
completedTests.some(
  (item) =>
    item.testId === test.id &&
    (
      item.status === "Submitted" ||
      item.status === "Evaluated"
    )
)
?
<>
  <button
    className="glass-btn"
    disabled
    style={{
      background:"#16a34a",
      color:"white",
      marginRight:"10px"
    }}
  >
    ✅ Submitted
  </button>

  <button
    className="glass-btn"
    onClick={() =>
      navigate(`/student-result/${test.id}`)
    }
  >
    📊 See Result
  </button>
</>
:
<button
  className="glass-btn"
  onClick={()=>startExam(test)}
>
  Start Test
</button>
}


</div>


))


}



</div>









{/* ==========================
 ASSIGNMENT UPLOAD
========================== */}


<div
className="glass"
style={{
padding:"20px",
marginTop:"30px"
}}
>


<h2>
📤 Submit Assignment
</h2>



<input

type="file"

ref={fileInputRef}

onChange={(e)=>
setSelectedFile(
e.target.files[0]
)
}

/>



<br/><br/>


<button

className="glass-btn"

disabled={loading}

onClick={handleUpload}

>


{
loading ?

"Uploading..."

:

"Upload Assignment"

}


</button>


</div>









{/* ==========================
 SUBMISSION HISTORY
========================== */}


<div
className="glass"
style={{
padding:"20px",
marginTop:"30px"
}}
>


<h2>
📄 Submission History
</h2>



{

docs.length===0 ?

<p>
No submissions yet.
</p>


:


docs.map(item=>(


<div

key={item.id}

style={{
borderBottom:"1px solid #334155",
padding:"15px"
}}

>


<h4>
{item.assignmentName}
</h4>


<p>
Status :
{item.status}
</p>




<a

href={item.fileURL}

target="_blank"

rel="noreferrer"

style={{
color:"#60a5fa"
}}

>

View File

</a>

{/* Badge for this assignment */}
{item.status === "Signed" &&
  badges
    .filter(
      badge =>
        badge.badgeType === "Assignment Completion" &&
        badge.description?.includes(item.assignmentName)
    )
    .map(badge => (
      <div
        key={badge.id}
        style={{
          marginTop: "15px",
          padding: "15px",
          border: "1px solid #facc15",
          borderRadius: "10px",
          background: "#422006"
        }}
      >
        <h4 style={{ color: "#facc15" }}>
          🏆 Badge Earned
        </h4>

        <p>
          <b>{badge.title}</b>
        </p>

        <p>
          {badge.description}
        </p>

        <p>
          <b>Issued By:</b> {badge.issuedBy}
        </p>
        <div
  style={{
    background: "white",
    display: "inline-block",
    padding: "10px",
    marginTop: "10px"
  }}
>
  <QRCodeCanvas
    id={`qr-${badge.badgeId}`}
    value={getVerifyURL(badge.badgeId)}
    size={150}
  />
</div>

<br />
<br />

<button
  className="glass-btn"
  onClick={() => handleDownloadQR(badge.badgeId)}
>
  📥 Download QR
</button>
      </div>
    ))}
</div>


))


}



</div>

<br/><br/>



{/* IMPORTANT:
No Integrity Score component here
No Violations shown to student
*/}





</div>

);
}
