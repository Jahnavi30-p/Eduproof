import { useEffect, useRef } from "react";
import { useViolation } from "../context/ViolationContext";

export default function TabSwitchDetector() {

  const { addViolation } = useViolation();

  const lastSwitch = useRef(0);


  useEffect(() => {

    const handleVisibility = () => {

      if (document.hidden) {

        const now = Date.now();

        // avoid duplicate spam
        if(now - lastSwitch.current > 5000){

          console.log(
            "⚠️ Tab switched"
          );

          addViolation(
            "Tab Switching Detected"
          );

          lastSwitch.current = now;

        }

      }

    };


    document.addEventListener(
      "visibilitychange",
      handleVisibility
    );


    return () => {

      document.removeEventListener(
        "visibilitychange",
        handleVisibility
      );

    };


  }, [addViolation]);


  return null;
}