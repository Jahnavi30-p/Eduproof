import { useEffect, useRef } from "react";
import {
  FilesetResolver,
  FaceLandmarker,
} from "@mediapipe/tasks-vision";

export default function FaceDetector({
  webcamRef,
  setFaceDetected,
  setFaceLandmarks,
  addViolation,
}) {
  const faceLandmarkerRef = useRef(null);
  const animationFrameRef = useRef(null);

  const noFaceStart = useRef(null);
  const multiFaceStart = useRef(null);

  const noFaceViolation = useRef(false);
  const multiFaceViolation = useRef(false);

  const lastVideoTime = useRef(-1);

  useEffect(() => {
    let mounted = true;

    const initialize = async () => {
      try {
        const vision =
          await FilesetResolver.forVisionTasks(
            "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
          );

        faceLandmarkerRef.current =
          await FaceLandmarker.createFromOptions(
            vision,
            {
              baseOptions: {
                modelAssetPath:
                  "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/latest/face_landmarker.task",
              },

              runningMode: "VIDEO",

              // Detect multiple faces
              numFaces: 5,

              outputFaceBlendshapes: true,

              outputFacialTransformationMatrixes: true,
            }
          );

        console.log(
          "✅ Face Landmarker Loaded"
        );

        detectFaces();

      } catch (error) {
        console.error(
          "❌ Face Landmarker Error:",
          error
        );
      }
    };

    const detectFaces = () => {
      if (!mounted) return;

      const video =
        webcamRef.current?.getVideo();

      if (
        video &&
        video.readyState === 4 &&
        faceLandmarkerRef.current
      ) {

        // Only process a new video frame
        if (
          lastVideoTime.current !==
          video.currentTime
        ) {
          lastVideoTime.current =
            video.currentTime;

          const results =
            faceLandmarkerRef.current.detectForVideo(
              video,
              performance.now()
            );

          const faces =
            results.faceLandmarks || [];

          const faceCount =
            faces.length;

          console.log(
            "👤 Faces:",
            faceCount
          );

          // ==========================================
          // SAVE FIRST FACE LANDMARKS
          // ==========================================

          if (faceCount > 0) {
            setFaceLandmarks(
              faces[0]
            );
          } else {
            setFaceLandmarks(null);
          }

          // ==========================================
          // EXACTLY ONE FACE
          // ==========================================

          if (faceCount === 1) {

            setFaceDetected(true);

            // Reset no-face timer
            noFaceStart.current =
              null;

            noFaceViolation.current =
              false;

            // Reset multiple-face timer
            multiFaceStart.current =
              null;

            multiFaceViolation.current =
              false;
          }

          // ==========================================
          // MORE THAN ONE FACE
          // ==========================================

          else if (faceCount > 1) {

            setFaceDetected(true);

            // There is a face, so no-face
            // detection must be reset.
            noFaceStart.current =
              null;

            noFaceViolation.current =
              false;

            // Start multiple-face timer
            if (
              !multiFaceStart.current
            ) {
              multiFaceStart.current =
                Date.now();

              console.log(
                "⏱️ Multiple faces timer started"
              );
            }

            const duration =
              Date.now() -
              multiFaceStart.current;

            console.log(
              `👥 Multiple faces: ${(
                duration / 1000
              ).toFixed(1)} sec`
            );

            // ======================================
            // REQUIRE 5 SECONDS
            // ======================================

            if (
              duration >= 5000 &&
              !multiFaceViolation.current
            ) {

              addViolation({
                type:
                  "Additional Person Detected",

                severity: "high",

                confidence: 1,

                details:
                  `${faceCount} faces detected in camera.`,
              });

              console.log(
                "🚨 Additional Person Detected"
              );

              multiFaceViolation.current =
                true;
            }
          }

          // ==========================================
          // NO FACE
          // ==========================================

          else {

            setFaceDetected(false);

            // Reset multiple-face state
            multiFaceStart.current =
              null;

            multiFaceViolation.current =
              false;

            // Start no-face timer
            if (
              !noFaceStart.current
            ) {
              noFaceStart.current =
                Date.now();

              console.log(
                "⏱️ No-face timer started"
              );
            }

            const duration =
              Date.now() -
              noFaceStart.current;

            console.log(
              `🚫 No face: ${(
                duration / 1000
              ).toFixed(1)} sec`
            );

            // ======================================
            // REQUIRE 5 SECONDS
            // ======================================

            if (
              duration >= 5000 &&
              !noFaceViolation.current
            ) {

              addViolation({
                type:
                  "Face Not Detected",

                severity: "high",

                confidence: 1,
              });

              console.log(
                "🚨 Face Not Detected"
              );

              noFaceViolation.current =
                true;
            }
          }
        }
      }

      animationFrameRef.current =
        requestAnimationFrame(
          detectFaces
        );
    };

    initialize();

    return () => {
      mounted = false;

      if (
        animationFrameRef.current
      ) {
        cancelAnimationFrame(
          animationFrameRef.current
        );
      }

      if (
        faceLandmarkerRef.current
      ) {
        faceLandmarkerRef.current.close();

        faceLandmarkerRef.current =
          null;
      }
    };
  }, [
    webcamRef,
    setFaceDetected,
    setFaceLandmarks,
    addViolation,
  ]);

  return null;
}