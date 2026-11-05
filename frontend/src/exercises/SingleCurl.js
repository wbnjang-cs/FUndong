// workout/exercises/curl.js

import { useEffect } from "react";
import { config } from "../config";
import { LM } from "../constants";

let phase = "left";

export const SingleArmCurl = {
  anglesNeeded: {
    elbow: [LM.rightShoulder, LM.rightElbow, LM.rightWrist],
    elbowL: [LM.leftShoulder, LM.leftElbow, LM.leftWrist]
  },
  warnings: {
    overCurled:   { message: "Raising arm too high", tally: true },
    straightened: { message: "Don't straighten your arm fully", tally: true },
  },
  createTracker({ repsPerSet, setAmount, onRepComplete, onSetComplete, onPhaseChange}) {
    let reps = 0;
    let sets = 0;
    phase = "left";
    onPhaseChange("Curl with your left arm.")

    return {
      addRep() {
        if (sets >= setAmount) return;

        reps++;
        const setBreakdown = {
          setName: `Set ${sets + 1} ${phase} side`,
          reps: reps
        }

        if (reps >= repsPerSet) {
            if(phase == "left") {
                onSetComplete?.({ sets, setBreakdown });
                phase = "right";
                onPhaseChange("Curl with your right arm.")
            }
            else {
                sets++;
                onSetComplete?.({ sets, setBreakdown });
                phase = "left"
                onPhaseChange("Curl with your left arm")
            }
            reps = 0;
        }
        onRepComplete?.({ reps, sets});
      },
    };
  },

  handleAngles({ onRep, onWarning }) {
    const s = config["Single Arm Curl"];
    let stage = null;
    const activeWarnings = new Set();
    const lastTriggered = {};

    function setWarning(key, warningTriggered) {
      if (warningTriggered === activeWarnings.has(key)) return;   // nothing changed, stay quiet
      if (warningTriggered) {
        const triggerTime = performance.now();
        if (triggerTime - (lastTriggered[key] ?? -Infinity) < s.warnCoolDown) return;
        lastTriggered[key] = triggerTime;
        activeWarnings.add(key);
      }
      else activeWarnings.delete(key);
      onWarning([...activeWarnings]);
    }

    return function update({elbow, elbowL}) {
      
      let minAngle = elbowL
      if (phase === "right") {
        minAngle = elbow
      }

      if (stage !== "raised" && minAngle <= s.repUpper) {
          stage = "raised"
      }
      else if (stage === "raised" && minAngle >= s.repLower) {
          stage = "lowered"
          onRep();
      }


      setWarning("overCurled", stage === "raised" && minAngle < s.warnUpper);
      setWarning("straightened", stage === "lowered" && minAngle >= s.warnLower);
    }
  }
}