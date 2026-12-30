import React, { useEffect, useState } from "react";
import { useViolation } from "../context/ViolationContext";


export default function IntegrityScore(){

  const { violations } = useViolation();

  const [score,setScore] = useState(100);



  useEffect(()=>{

    let currentScore = 100;


    violations.forEach((v)=>{

      if(v.type.includes("Mobile Phone")){
        currentScore -= 15;
      }

      else if(v.type.includes("Multiple Persons")){
        currentScore -= 20;
      }

      else if(v.type.includes("Face Not Detected")){
        currentScore -= 10;
      }

      else if(v.type.includes("Head Turned")){
        currentScore -= 5;
      }

      else if(v.type.includes("Tab")){
        currentScore -= 10;
      }

    });



    if(currentScore < 0){
      currentScore = 0;
    }


    setScore(currentScore);


  },[violations]);



  return(

    <div
      style={{
        marginTop:"20px",
        padding:"20px",
        border:"2px solid gray",
        borderRadius:"10px"
      }}
    >

      <h2>
        AI Integrity Score
      </h2>


      <h1>
        {score}%
      </h1>


      {
        score >= 80 ?

        <p style={{color:"green"}}>
          Status : Normal
        </p>

        :

        score >= 50 ?

        <p style={{color:"orange"}}>
          Status : Suspicious
        </p>

        :

        <p style={{color:"red"}}>
          Status : High Risk
        </p>

      }


    </div>

  );

}