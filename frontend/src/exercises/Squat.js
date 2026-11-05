
import { config } from "../config";
import { LM } from "../constants";

export const Squat = {
  anglesNeeded: {
    leftLeg : [LM.leftAnkle, LM.leftKnee, LM.leftHip],
    rightLeg : [LM.rightAnkle, LM.rightKnee, LM.rightHip]
  },
  warnings: {
    notLowEnough : {message : "You need to go lower", tally : true }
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
    const s = config["Squat"];
    let stage = null;
    let started = false;
    //Currently active warnings to prevent repeat notifications
    const activeWarnings = new Set();
    //tracks time to implement warning cooldown
    const lastTriggered = {};

    function setWarning(key, warningTriggered) {
      if (warningTriggered === activeWarnings.has(key)) return;
      if (warningTriggered) {
        const triggerTime = performance.now();
        if (triggerTime - (lastTriggered[key] ?? -Infinity) < s.warnCoolDown) return;
        lastTriggered[key] = triggerTime;
        activeWarnings.add(key);
      }
      else activeWarnings.delete(key);
      onWarning([...activeWarnings]);
    }

    return function update({leftLeg, rightLeg}) {
      
        let minAngle = leftLeg

        if (rightLeg < leftLeg) minAngle = rightLeg;
        
        if (minAngle <= s.startAngle) {
            started = true
            setWarning("notLowEnough", false)
        }

        if (stage !== "lowered" && minAngle <= s.squatAngle) {
            stage = "lowered"
        }

        else if(stage === "lowered" && minAngle >= s.riseAngle) {
            stage = "raised"
            onRep()
            started = false
        }

        else if (started && minAngle >= s.riseAngle) {
            setWarning("notLowEnough", true)
            started = false
        }


        
    }
  }
}