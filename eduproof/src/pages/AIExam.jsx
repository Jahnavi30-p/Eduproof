import React, {useEffect,useState} from "react";
import {useParams} from "react-router-dom";

import CameraFeed from "../components/CameraFeed";
import EyeTracker from "../components/EyeTracker";

import {db} from "../firebase";

import {
doc,
getDoc
}
from "firebase/firestore";


export default function AIExam(){


const {testId}=useParams();


const [test,setTest]=useState(null);

const [started,setStarted]=useState(false);



useEffect(()=>{


const loadTest=async()=>{


const ref=doc(
db,
"tests",
testId
);


const snap=await getDoc(ref);


if(snap.exists()){


setTest({

id:snap.id,

...snap.data()

});


}


};


loadTest();


},[testId]);





if(!test)
return <h2>Loading Test...</h2>;





const startExam=()=>{


setStarted(true);


// open google form after AI starts

setTimeout(()=>{


window.open(
test.testLink,
"_blank"
);


},3000);



};





return(

<div>


<h1>
AI Proctored Examination
</h1>



<h2>
{test.testName}
</h2>




{
started &&

<>

<h3>
🟢 AI Proctoring Active
</h3>


<CameraFeed/>


<EyeTracker/>


</>

}





<br/>

<button
onClick={startExam}
>


{
started ?

"Proctoring Running"

:

"Start Test"

}


</button>



</div>


);


}