import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

import { auth, db } from "../firebase";

import {
  signInWithEmailAndPassword
} from "firebase/auth";

import {
  doc,
  getDoc
} from "firebase/firestore";


export default function Login(){


const [email,setEmail]=useState("");

const [password,setPassword]=useState("");

const [loading,setLoading]=useState(false);


const navigate=useNavigate();






const handleLogin=async(e)=>{


e.preventDefault();


setLoading(true);



try{


// ==========================
// FIREBASE LOGIN
// ==========================


const userCredential =

await signInWithEmailAndPassword(

auth,

email,

password

);



const user =
userCredential.user;



console.log(
"Logged User:",
user.uid
);




// ==========================
// GET USER PROFILE
// ==========================


const userRef =
doc(
db,
"users",
user.uid
);



const userSnap =
await getDoc(userRef);




if(!userSnap.exists()){


alert(
"User profile not found in Firestore"
);


setLoading(false);

return;


}



const userData =
userSnap.data();



console.log(
"User Data:",
userData
);






// ==========================
// SAVE SESSION
// ==========================


localStorage.setItem(

"userRole",

userData.role || ""

);


localStorage.setItem(

"userEmail",

userData.email || user.email

);


localStorage.setItem(

"batchId",

userData.batchId || ""

);








// ==========================
// ROLE REDIRECT
// ==========================


const role =
(userData.role || "")
.toLowerCase()
.trim();




if(role==="student"){


navigate("/student");


}


else if(role==="faculty"){


navigate("/faculty");


}


else{


alert(
"Invalid role assigned to user"
);


}




}



catch(error){


console.log(
"LOGIN ERROR:",
error
);



let message =
"Login failed";



switch(error.code){


case "auth/invalid-email":

message =
"Invalid email format";

break;



case "auth/invalid-credential":

message =
"Wrong email or password";

break;



case "auth/user-not-found":

message =
"Account does not exist";

break;



case "auth/wrong-password":

message =
"Wrong password";

break;



case "auth/too-many-requests":

message =
"Too many attempts. Try later";

break;



default:

message =
error.message;


}



alert(
"Login Error: "+message
);



}


finally{


setLoading(false);


}



};







return(


<div

className="container"

style={{

display:"flex",

justifyContent:"center",

alignItems:"center",

minHeight:"80vh"

}}

>


<div

className="glass"

style={{

padding:"50px",

width:"100%",

maxWidth:"450px",

textAlign:"center",

borderRadius:"20px"

}}

>



<div

style={{

fontSize:"2.5rem",

marginBottom:"10px"

}}

>

🔐

</div>




<h2

style={{

color:"white"

}}

>

Portal Access

</h2>




<p

style={{

color:"#94a3b8"

}}

>

Enter your EduProof credentials

</p>








<form

onSubmit={handleLogin}

style={{

display:"flex",

flexDirection:"column",

gap:"15px"

}}

>



<input


type="email"


placeholder="Institutional Email"


className="glass-input"


required


value={email}


onChange={(e)=>

setEmail(
e.target.value
)

}


/>







<input


type="password"


placeholder="Password"


className="glass-input"


required


value={password}


onChange={(e)=>

setPassword(
e.target.value
)

}


/>








<button


type="submit"


className="glass-btn"


disabled={loading}


>


{

loading

?

"Authenticating..."

:

"Login to Dashboard"

}



</button>



</form>









<p

style={{

marginTop:"20px",

color:"#94a3b8"

}}

>


Don't have an account?


<span


style={{

color:"#60a5fa",

cursor:"pointer",

marginLeft:"5px"

}}


onClick={()=>navigate("/signup")}


>

Register here

</span>



</p>





</div>



</div>



);


}