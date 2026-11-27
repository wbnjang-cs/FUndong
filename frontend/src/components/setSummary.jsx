import { getFeedback } from "../hooks/getFeedback";
import { useState } from "react";
export default function SetSummary({ info, onReturn }) {
  const [feedback, setFeedback] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleFeedback() {
    setLoading(true);
    setFeedback("");
    try {
      setFeedback(await getFeedback(info));
    } catch (err) {
      console.error(err);
      setFeedback("Couldn't get feedback right now, try again in a moment.");
    } finally {
      setLoading(false);
    }

  }
  return (
    <div className="popup">
      <div className="popuptext">
        <h2>Sets done, good job!</h2>
        <p className="summary">
          {info.exercise}, {info.targetSets} sets of {info.targetReps} reps
        </p>

        <div className="setlist">
          {info.sets.map((set, i) => {
            const entries = Object.entries(set.warnings);
            return (
              <div className="setcard" key={i}>
                <div className="settitle">
                  <span>{set.setName}</span>
                  <span>{set.reps} reps</span>
                </div>
                {entries.length === 0 ? (
                  <div className="clean">Clean form</div>
                ) : (
                  entries.map(([message, count]) => (
                    <div className="warnrow" key={message}>
                      <span>{message}</span>
                      <span>x{count}</span>
                    </div>
                  ))
                )}
              </div>
            );
          })}
        </div>
        <button onClick={onReturn}>Return</button>
        <button onClick={handleFeedback} disabled={loading}>
          {loading ? "Getting feedback..." : "Get AI summary"}
        </button>
        {feedback && <p className="feedback">{feedback}</p>}
      </div>
    </div>
  );
}