import { useRef, useState, useEffect } from "react";
import { exercises } from "../exercises";
import PoseTracker from "../components/poseTracker";
import SetSummary from "../components/setSummary";
import { unlockAudio, playSet, playRep, playWarning } from "../utils/sound";
import "../App.css";

export default function ExercisePage({ repsPerSet, setAmount, exerciseName, updateConfig }) {
  const allowDrawRef = useRef(true);
  const [reps, setReps] = useState(0);
  const [warnings, setWarnings] = useState([]);
  const [setsCompleted, setSetsCompleted] = useState(0);
  const [soundAllowed, setSoundAllowed] = useState(false);
  const [drawAllowed, setDrawAllowed] = useState(true);
  const [cameraOn, setCameraOn] = useState(true);
  const [phaseChangeMessage, setPhaseChangeMessage] = useState(null)
  const prevWarnings = useRef([]);
  

  const exerciseInfo = useRef({
    exercise: exerciseName,
    targetSets: setAmount,
    targetReps: repsPerSet,
    sets: [],
  });

  const currentWarnings = useRef({});
  const exerciseObject = exercises[exerciseName];
  const done = setsCompleted >= setAmount;

  function handleRepComplete({reps}) {
    setReps(reps);
    playRep();
  }

  function handleSetComplete({ sets, setBreakdown }) {
    setSetsCompleted(sets)
    setBreakdown.warnings = currentWarnings.current
    exerciseInfo.current.sets.push(setBreakdown);
    currentWarnings.current = {};
    playSet();
  }

  function handleWarning(keys) {
    const newKeys = keys.filter((k) => !prevWarnings.current.includes(k));
    prevWarnings.current = keys;

    setWarnings(keys.map((k) => exerciseObject.warnings[k].message));

    if (newKeys.length > 0) playWarning();
    for (const k of newKeys) {
      const { message, tally = true } = exerciseObject.warnings[k];
      if (!tally) continue;
      currentWarnings.current[message] = (currentWarnings.current[message] ?? 0) + 1;
    }
  }



  function toggleDrawing() {
    const next = !allowDrawRef.current;
    allowDrawRef.current = next;
    setDrawAllowed(next);
  }

  function togglePause() {
    if (cameraOn) setWarnings([]);
    setCameraOn((p) => !p);
  }

  const [tracker] = useState(() =>
    exerciseObject.createTracker({
      repsPerSet,
      setAmount,
      onRepComplete: handleRepComplete,
      onSetComplete: handleSetComplete,
      onPhaseChange: setPhaseChangeMessage
    })
  );


  return (
    <div className="webcampage">
      <PoseTracker
        active={cameraOn}
        exercise={exerciseObject}
        allowDrawRef={allowDrawRef}
        onRep={tracker.addRep}
        onWarning={handleWarning}
      />

      <div className="stats">
        <div className="stat"><small>Reps</small>{reps} / {repsPerSet}</div>
        <div className="stat"><small>Sets</small>{setsCompleted} / {setAmount}</div>
      </div>

      <div className="warning">
        {warnings.map((w) => (
          <div key={w}>{w}</div>
        ))}
      </div>

      <div className="controls">
        <button onClick={() => setSoundAllowed(unlockAudio())}>
          {soundAllowed ? "Stop audio" : "Start audio"}
        </button>
        <button onClick={toggleDrawing}>
          {drawAllowed ? "Turn off drawing" : "Turn on drawing"}
        </button>
        <button onClick={togglePause}>
          {cameraOn ? "Pause Camera" : "Resume Camera"}
        </button>
      </div>

      <button onClick={() => updateConfig(null)}>
        Exit exercise
      </button>

      {done && (<div> 
        <SetSummary info={exerciseInfo.current} onReturn={() => updateConfig(null)} />
        </div>
      )}

      {phaseChangeMessage && (
        <div>
          <p> {phaseChangeMessage} </p>
          <button onClick={() => setPhaseChangeMessage(null)}> Ok </button>
        </div>
      )}
    </div>
  );
}


