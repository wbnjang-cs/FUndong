// pages/settingsPage.jsx
import { useRef, useState } from "react";
import { config } from "../config";
import { exercises } from "../exercises";
import PoseTracker from "../components/poseTracker";
import { globalPreviewExercise } from "../exercises";

export default function SettingsPage({ onBack }) {
  const [section, setSection] = useState("Global");

  // throwaway state for the test feed, never touches real session data
  const allowDrawRef = useRef(true);
  const [reps, setReps] = useState(0);
  const [warnings, setWarnings] = useState([]);
  const [restartNeeded, setRestartNeeded] = useState(false)
  const exerciseObject = exercises[section] ?? globalPreviewExercise;

  function handleRep() {
    setReps((r) => r + 1);
  }

  function handleWarning(keys) {
    setWarnings(keys.map((k) => exerciseObject.warnings[k].message));
  }

  function SectionEditor({ name }) {
    const [settings, setSettings] = useState({ ...config[name] });

    function change(key, raw) {
      setSettings((prev) => ({ ...prev, [key]: raw }));
      if (raw === "") return;
      const specialInput = config[name].inputType?.[key];
      config[name][key] = specialInput?.type === "select" ? raw : Number(raw);
      if (specialInput?.restartNeeded) {
        setRestartNeeded(true)
      }
      localStorage.setItem("settings", JSON.stringify(config))
    }

    const entries = Object.entries(settings);
    if (entries.length === 0) return <p>No settings yet.</p>;

    return (
      <div>
        {entries.map(([key, value]) => {
          if (key === "inputType") return null;
          const specialInput = settings.inputType?.[key];

          return (
            <label key={key} style={{ display: "block" }}>
              {key}
              {specialInput?.type === "select" ? (
                <select value={value} onChange={(e) => change(key, e.target.value)}>
                  {specialInput.options.map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              ) : (
                <input
                  type="number"
                  value={value}
                  onChange={(e) => change(key, e.target.value)}
                />
              )}
            </label>
          );
        })}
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


        {restartNeeded && <p>Please go back to Main Home Page for change to take effect</p>}
        <SectionEditor key={section} name={section} />
      </div>
      {exerciseObject && (
        <>
          <PoseTracker
            active={true}
            exercise={exerciseObject}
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