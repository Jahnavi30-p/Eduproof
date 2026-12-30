import React, { useEffect, useRef } from "react";

export default function HeadPose({ faceLandmarks, addViolation }) {
  const directionRef = useRef("Center");
  const directionStart = useRef(null);
  const violationReported = useRef(false);

  useEffect(() => {
    if (!faceLandmarks) {
      directionRef.current = "Center";
      directionStart.current = null;
      violationReported.current = false;
      return;
    }

    const nose = faceLandmarks[1];
    const leftEye = faceLandmarks[33];
    const rightEye = faceLandmarks[263];

    if (!nose || !leftEye || !rightEye) {
      return;
    }

    const leftDistance = Math.abs(nose.x - leftEye.x);
    const rightDistance = Math.abs(rightEye.x - nose.x);

    const difference = leftDistance - rightDistance;

    const THRESHOLD = 0.008;

    let direction = "Center";

    if (difference > THRESHOLD) {
      direction = "Left";
    } else if (difference < -THRESHOLD) {
      direction = "Right";
    }

    if (direction === "Center") {
      directionRef.current = "Center";
      directionStart.current = null;
      violationReported.current = false;
      return;
    }

    if (directionRef.current !== direction) {
      directionRef.current = direction;
      directionStart.current = Date.now();
      violationReported.current = false;
      return;
    }

    if (!directionStart.current) {
      directionStart.current = Date.now();
      return;
    }

    const duration = Date.now() - directionStart.current;

    if (duration >= 5000 && !violationReported.current) {
      addViolation({
        type: `Head Turned ${direction}`,
        severity: "medium",
        confidence: 0.9,
      });

      violationReported.current = true;
    }
  }, [faceLandmarks, addViolation]);

  return null;
}