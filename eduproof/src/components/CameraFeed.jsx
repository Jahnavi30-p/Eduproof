import React, {
  forwardRef,
  useImperativeHandle,
  useRef
} from "react";

import Webcam from "react-webcam";


const CameraFeed = forwardRef((props, ref) => {


  const webcamRef = useRef(null);



  // Expose webcam controls to parent
useImperativeHandle(ref, () => ({

  video: webcamRef.current?.video,

  stopCamera: () => {

    const video = webcamRef.current?.video;

    if (video && video.srcObject) {

      const tracks = video.srcObject.getTracks();

      tracks.forEach(track => track.stop());

      video.srcObject = null;

    }

  },

  getVideo: () => webcamRef.current?.video

}));




return(


<div

style={{

width:"640px",

margin:"20px auto",

border:"3px solid #1976d2",

borderRadius:"10px",

overflow:"hidden"

}}

>



<Webcam

ref={webcamRef}

audio={false}

mirrored={true}

screenshotFormat="image/jpeg"


videoConstraints={

{

width:640,

height:480,

facingMode:"user"

}

}



style={

{

width:"100%"

}

}


/>



</div>


);


});


export default CameraFeed;