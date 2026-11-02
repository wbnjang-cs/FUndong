const API_BASE = "http://127.0.0.1:8000";

export async function getFeedback(info) {
  const response = await fetch(`${API_BASE}/feedback`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(info),
  });

  if (!response.ok) {
    throw new Error(`Feedback failed: ${response.status}`);
  }

  const data = await response.json();
  return data.feedback;
}