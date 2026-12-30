import React, { useEffect, useRef } from "react";

export default function EyeTracker({ faceLandmarks, addViolation }) {
  const currentDirection = useRef("Center");
  const directionStart = useRef(null);
  const violationReported = useRef(false);

  useEffect(() => {
    if (!faceLandmarks) {
      currentDirection.current = "Center";
      directionStart.current = null;
      violationReported.current = false;
      return;
    }

    const leftIris = faceLandmarks[468];
    const rightIris = faceLandmarks[473];

    const leftEyeOuter = faceLandmarks[33];
    const leftEyeInner = faceLandmarks[133];

    const rightEyeInner = faceLandmarks[362];
    const rightEyeOuter = faceLandmarks[263];

    const leftEyeTop = faceLandmarks[159];
    const leftEyeBottom = faceLandmarks[145];

    const rightEyeTop = faceLandmarks[386];
    const rightEyeBottom = faceLandmarks[374];

    if (
      !leftIris ||
      !rightIris ||
      !leftEyeOuter ||
      !leftEyeInner ||
      !rightEyeInner ||
      !rightEyeOuter ||
      !leftEyeTop ||
      !leftEyeBottom ||
      !rightEyeTop ||
      !rightEyeBottom
    ) {
      return;
    }

    const leftMinX = Math.min(leftEyeOuter.x, leftEyeInner.x);
    const leftMaxX = Math.max(leftEyeOuter.x, leftEyeInner.x);

    const rightMinX = Math.min(rightEyeInner.x, rightEyeOuter.x);
    const rightMaxX = Math.max(rightEyeInner.x, rightEyeOuter.x);

    const leftHorizontal =
      (leftIris.x - leftMinX) / (leftMaxX - leftMinX);

    const rightHorizontal =
      (rightIris.x - rightMinX) / (rightMaxX - rightMinX);

    const horizontalRatio =
      (leftHorizontal + rightHorizontal) / 2;

    const leftMinY = Math.min(leftEyeTop.y, leftEyeBottom.y);
    const leftMaxY = Math.max(leftEyeTop.y, leftEyeBottom.y);

    const rightMinY = Math.min(rightEyeTop.y, rightEyeBottom.y);
    const rightMaxY = Math.max(rightEyeTop.y, rightEyeBottom.y);

    const leftVertical =
      (leftIris.y - leftMinY) / (leftMaxY - leftMinY);

    const rightVertical =
      (rightIris.y - rightMinY) / (rightMaxY - rightMinY);

    const verticalRatio =
      (leftVertical + rightVertical) / 2;

    let direction = "Center";

    if (horizontalRatio < 0.38) {
      direction = "Looking Left";
    } else if (horizontalRatio > 0.62) {
      direction = "Looking Right";
    } else if (verticalRatio < 0.35) {
      direction = "Looking Up";
    } else if (verticalRatio > 0.65) {
      direction = "Looking Down";
    }

    if (direction === "Center") {
      currentDirection.current = "Center";
      directionStart.current = null;
      violationReported.current = false;
      return;
    }

    if (currentDirection.current !== direction) {
      currentDirection.current = direction;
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
        type: direction,
        severity: "medium",
        confidence: 0.9,
      });

      violationReported.current = true;
    }
  }, [faceLandmarks, addViolation]);

  return null;
}