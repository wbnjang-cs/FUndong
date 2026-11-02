// pages/settingsPage.jsx
import { useRef, useState } from "react";
import { config } from "../config";
import { exercises } from "../exercises";
import PoseTracker from "../components/poseTracker";

export default function SettingsPage({ onBack }) {
  const [section, setSection] = useState("Bicep Curl");

  // throwaway state for the test feed, never touches real session data
  const allowDrawRef = useRef(true);
  const [reps, setReps] = useState(0);
  const [warnings, setWarnings] = useState([]);

  const exercise = exercises[section];

  function handleRep() {
    setReps((r) => r + 1);
  }

  function handleWarning(keys) {
    setWarnings(keys.map((k) => exercise.warnings[k].message));
  }

  function SectionEditor({ name }) {
    const [values, setValues] = useState({ ...config[name] });

  function change(key, raw) {
    setValues((prev) => ({ ...prev, [key]: raw }));   // form shows exactly what was typed
    if (raw !== "") config[name][key] = Number(raw);  // state machine only gets valid numbers
  }

    const entries = Object.entries(values);
    if (entries.length === 0) return <p>No settings yet.</p>;

    return (
      <div>
        {entries.map(([key, value]) => (
          <label key={key} style={{ display: "block" }}>
            {key}
            <input
              type="number"
              value={value}
              onChange={(e) => change(key, e.target.value)}
            />
          </label>
        ))}
      </div>
    );
  }

  return (
    <div>
      <button onClick={() => onBack(null)}>Back</button>
      <div className="menu">
        <select value={section} onChange={(e) => setSection(e.target.value)}>
          {Object.keys(config).map((name) => (
            <option key={name} value={name}>{name}</option>
          ))}
        </select>

        <SectionEditor key={section} name={section} />
      </div>
      {exercise && (
        <>
          <PoseTracker
            active={true}
            exercise={exercise}
            allowDrawRef={allowDrawRef}
            onRep={handleRep}
            onWarning={handleWarning}
          />
          <p>Test reps: {reps}</p>
          <div className="warning">
            {warnings.map((w) => (
              <div key={w}>{w}</div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}