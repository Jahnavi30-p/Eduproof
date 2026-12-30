import { useEffect, useRef } from "react";
import * as cocoSsd from "@tensorflow-models/coco-ssd";
import "@tensorflow/tfjs";

export default function ObjectDetector({
  webcamRef,
  addViolation,
}) {
  const modelRef = useRef(null);
  const animationFrameRef = useRef(null);

  // Start time for each detected object
  const objectTimers = useRef({});

  // Prevent repeated violations while object remains visible
  const objectLogged = useRef({});

  // Last time each object was detected
  const lastSeen = useRef({});

  // ==========================================
  // OBJECTS WE WANT TO MONITOR
  // ==========================================

  const TARGET_OBJECTS = {
    "cell phone": {
      type: "Mobile Phone Detected",
      severity: "high",
    },

    "book": {
      type: "Book Detected",
      severity: "high",
    },

    
  };

  useEffect(() => {
    let mounted = true;

    const loadModel = async () => {
      try {
        modelRef.current =
          await cocoSsd.load();

        console.log(
          "✅ COCO-SSD Object Detector Loaded"
        );

        detectObjects();
      } catch (error) {
        console.error(
          "❌ COCO-SSD Load Error:",
          error
        );
      }
    };

    const detectObjects = async () => {
      if (!mounted) return;

      const video =
        webcamRef.current?.video;

      if (
        video &&
        video.readyState === 4 &&
        modelRef.current
      ) {
        try {
          const predictions =
            await modelRef.current.detect(
              video
            );

          const now = Date.now();

          // ==========================================
          // CHECK EACH TARGET OBJECT
          // ==========================================

          Object.keys(TARGET_OBJECTS).forEach(
            (objectClass) => {

              const detected =
                predictions.find(
                  (prediction) =>
                    prediction.class ===
                      objectClass &&
                    prediction.score >= 0.60
                );

              // ========================================
              // OBJECT DETECTED
              // ========================================

              if (detected) {

                lastSeen.current[
                  objectClass
                ] = now;

                // Start timer
                if (
                  !objectTimers.current[
                    objectClass
                  ]
                ) {
                  objectTimers.current[
                    objectClass
                  ] = now;

                  console.log(
                    `⏱️ ${objectClass} timer started`
                  );
                }

                const elapsed =
                  now -
                  objectTimers.current[
                    objectClass
                  ];

                console.log(
                  `📦 ${objectClass}: ${(
                    elapsed / 1000
                  ).toFixed(1)} sec`
                );

                // ======================================
                // AFTER 5 SECONDS
                // ======================================

                if (
                  elapsed >= 5000 &&
                  !objectLogged.current[
                    objectClass
                  ]
                ) {
                  const config =
                    TARGET_OBJECTS[
                      objectClass
                    ];

                  addViolation({
                    type: config.type,

                    severity:
                      config.severity,

                    confidence:
                      detected.score,

                    details:
                      `${objectClass} detected in camera.`,
                  });

                  console.log(
                    `🚨 ${config.type}`
                  );

                  objectLogged.current[
                    objectClass
                  ] = true;
                }
              }

              // ========================================
              // OBJECT NOT DETECTED
              // ========================================

              else {

                const lastDetection =
                  lastSeen.current[
                    objectClass
                  ];

                // Wait 2 seconds before
                // deciding the object is actually gone.
                if (
                  lastDetection &&
                  now - lastDetection > 2000
                ) {
                  objectTimers.current[
                    objectClass
                  ] = null;

                  lastSeen.current[
                    objectClass
                  ] = null;

                  objectLogged.current[
                    objectClass
                  ] = false;

                  console.log(
                    `✅ ${objectClass} disappeared`
                  );
                }
              }
            }
          );

        } catch (error) {
          console.error(
            "❌ Object Detection Error:",
            error
          );
        }
      }

      animationFrameRef.current =
        requestAnimationFrame(
          detectObjects
        );
    };

    loadModel();

    return () => {
      mounted = false;

      if (
        animationFrameRef.current
      ) {
        cancelAnimationFrame(
          animationFrameRef.current
        );
      }
    };

  }, [webcamRef, addViolation]);

  return null;
}