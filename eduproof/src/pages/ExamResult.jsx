import React, { useEffect, useState } from "react";

import { auth, db } from "../firebase";

import {
  collection,
  query,
  where,
  onSnapshot
} from "firebase/firestore";


export default function ExamResult(){


  const [results,setResults] = useState([]);



  useEffect(()=>{


    if(!auth.currentUser)
      return;



    const q = query(
  collection(db, "examResults"),
  where(
    "studentEmail",
    "==",
    auth.currentUser.email
  )
);



    const unsubscribe =

    onSnapshot(q,(snapshot)=>{


      setResults(

        snapshot.docs.map(doc=>({

          id:doc.id,

          ...doc.data()

        }))

      );


    });



    return ()=>unsubscribe();



  },[]);






  return (

    <div

      className="container"

      style={{
        padding:"40px"
      }}

    >


      <h1 style={{color:"white"}}>
        📊 My Exam Results
      </h1>





      <div

        className="glass"

        style={{
          padding:"20px",
          marginTop:"30px"
        }}

      >



      {

        results.length===0

        ?


        <p style={{color:"white"}}>
          No results published yet.
        </p>


        :


        results.map(result=>(


          <div

            key={result.id}

            style={{

              border:"1px solid #334155",

              padding:"20px",

              borderRadius:"10px",

              marginBottom:"20px",

              color:"white"

            }}

          >



            <h2>
              {result.testName}
            </h2>




            <p>
              Marks :
              {" "}
              <strong>
                {result.marks}
              </strong>
            </p>




            <p>

              Result :
              {" "}


              <span

                style={{

                  color:

                  result.result==="PASS"

                  ?

                  "#4ade80"

                  :

                  "#f87171"

                }}

              >

                {result.result}

              </span>

            </p>





            <p>

              Teacher Comment :

              {" "}

              {result.teacherComment || "No comment"}

            </p>





            <p

              style={{

                fontSize:"0.8rem",

                color:"#94a3b8"

              }}

            >

              Evaluated By :

              {" "}

              {result.evaluatedBy}

            </p>




          </div>


        ))


      }



      </div>



    </div>


  );


}