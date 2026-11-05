// workout/exercises/curl.js

import { config } from "../config";
import { LM } from "../constants";

export const BicepCurl = {
  anglesNeeded: {
    elbow: [LM.rightShoulder, LM.rightElbow, LM.rightWrist],
    elbowL: [LM.leftShoulder, LM.leftElbow, LM.leftWrist]
  },
  warnings: {
    overCurled:   { message: "Raising arm too high", tally: true },
    straightened: { message: "Don't straighten your arm fully", tally: true },
    desynced:     { message: "One arm is going up too fast", tally: false },
  },
  createTracker({ repsPerSet, setAmount, onRepComplete, onSetComplete, onPhaseChange}) {
    let reps = 0;
    let sets = 0;

    return {
      addRep() {
        if (sets >= setAmount) return;

        reps++;
        if (reps >= repsPerSet) {
          sets++;
          const setBreakdown = {
            setName: `Set ${sets}`,
            reps : reps
          }
          reps = 0;
          onSetComplete?.({ sets, setBreakdown });
        }
        onRepComplete?.({reps, sets});
      },
    };
  },

  handleAngles({ onRep, onWarning }) {
    const s = config["Bicep Curl"];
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
      
      let minAngle = elbow
      if (elbowL < elbow) {
        minAngle = elbowL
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
      setWarning("desynced", Math.abs(elbow - elbowL) > s.warnDesync);
    }
  }
}