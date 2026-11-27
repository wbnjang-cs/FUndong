import { config } from "../config";
import { LM } from "../constants";

export const SeatedReverseFly = {
  anglesNeeded: {
    leftArm: [LM.rightShoulder, LM.leftShoulder, LM.leftElbow],
    rightArm: [LM.leftShoulder, LM.rightShoulder, LM.rightElbow],
    leftElbow: [LM.leftShoulder, LM.leftElbow, LM.leftWrist],
    rightElbow: [LM.rightShoulder, LM.rightElbow, LM.rightWrist]
  },
  warnings: {
    desynced : {message : "One arm is going up too fast"},
    elbowBent: {message: "Elbows aren't straight enough"}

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
    const s = config["Seated Reverse Fly"];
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

    return function update({leftArm, rightArm, leftElbow, rightElbow}) {
      
      let minAngle = leftArm
      if (rightArm < leftArm) {
        minAngle = rightArm
      }

      if (stage !== "raised" && minAngle >= s.repUpper) {
          stage = "raised"
      }
      else if (stage === "raised" && minAngle < s.repLower) {
          stage = "lowered"
          onRep();
      }


      setWarning("desynced", Math.abs(leftArm - rightArm) >= s.desync);
      setWarning("elbowBent", leftElbow <= s.elbowBend || rightElbow <= s.elbowBend);
    }
  }
}