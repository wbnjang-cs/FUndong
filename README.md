# FUndong (AI Fitness Trainer)

FUndong (fun + 운동, Korean for "exercise") is a web app that watches you work out through your webcam, counts your reps and sets, warns you about bad form as it happens, and then asks an AI coach for feedback on your session.

![FUndong demo](docs/fundong-demo.gif)

[Watch the full demo video](ADD_VIDEO_LINK_HERE)

## Features

* Live pose tracking in the browser with MediaPipe, with joint dots and angle arcs drawn over the video
* Automatic rep and set counting, based on the number of sets and reps you choose before starting
* Real time form warnings with sound cues
* A set by set summary at the end of each session, showing reps and warning counts
* AI coaching feedback from Gemini, generated from your session data
* A settings page to tune each exercise's thresholds, pick the tracking model (lite, full, or heavy), and test changes on a live camera feed
* Controls to toggle audio and drawing, and to pause the camera without losing your sets and reps

## Supported exercises

| Exercise | What it tracks | Form warnings |
|---|---|---|
| Bicep Curl | Both elbow angles at once | Raising the arm too high, straightening the arm fully, arms out of sync |
| Single Arm Curl | Left arm first, then right arm, prompting you to switch sides | Raising the arm too high, straightening the arm fully |
| Squat | Knee angle on both legs | Not going low enough |
| Seated Reverse Fly | Arm angle against the shoulder line, plus elbow angle | Elbows too bent, arms out of sync |

## How it works

```
Webcam
  -> MediaPipe Pose Landmarker (runs in the browser)
  -> body landmarks
  -> angle calculator
  -> exercise logic (rep stages and form warnings)
  -> session data (reps, sets, warning counts)
  -> POST /feedback to the FastAPI backend
  -> Gemini
  -> coaching feedback shown in the app
```

Pose detection and all the angle math run on the client, so rep counting and warnings are instant. Your video never leaves the browser. The only thing sent to the backend is a small summary of the session: exercise name, target sets and reps, reps done per set, and how many times each warning triggered.

## Tech stack

**Frontend:** React 19, Vite, MediaPipe Tasks Vision, Web Audio API, Oxlint

**Backend:** Python, FastAPI, Pydantic, google-genai (Gemini), python-dotenv

## Getting started

You will need Node.js, Python 3, a webcam, and a Gemini API key (free from Google AI Studio).

### 1. Clone the repo

```bash
git clone https://github.com/wbnjang-cs/FUndong.git
cd FUndong
```

### 2. Start the frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` and allow camera access.

### 3. Start the backend (Optional)
The backend is only necessary if you want to receive AI feedback. 

```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate
# macOS or Linux
source venv/bin/activate

pip install -r requirements.txt
```

Copy `.env.example` to a new file named `.env` and replace the placeholder with your own key:

```
GEMINI_API_KEY=your_key_here
```

Then run the server:

```bash
uvicorn main:app --reload
```

The API runs at `http://127.0.0.1:8000`, and you can try it at `/docs`.

## Using the app

1. Pick an exercise and enter your target sets and reps.
2. Step back so your upper body (or legs, for squats) is fully in frame, and start moving.
3. Watch the rep counter, and listen for the warning beeps if your form slips.
4. When you finish your sets, review the summary and click "Get AI summary" for coaching feedback.

The AI summary needs the backend running. Everything else works without it.

## Project structure

```
FUndong/
  backend/
    main.py                  FastAPI app, /feedback route, Gemini call
    requirements.txt
    .env.example
  frontend/src/
    exercises/               One file per exercise, plus a registry (index.js)
    components/              Pose tracker, webcam video, set summary
    hooks/                   Camera, frame loop, landmarker loading, feedback request
    pages/                   Menu, exercise (webcam), and settings pages
    utils/                   Angle math, drawing, sound, MediaPipe setup
    config.js                Per exercise thresholds, saved in the browser
    constants.js             Landmark name to index lookup
```

## Design decisions

* **Exercises are self contained definitions.** Each exercise file declares which angles it needs, its warnings, and its own rep and set logic. One generic pipeline computes the angles and feeds them in, so adding a new exercise means writing one file and registering it.
* **Pose detection is separate from exercise logic.** The tracker outputs landmarks, and the exercise modules only consume angles, which keeps the math easy to test and reason about.
* **Warnings have a cooldown and a tally flag.** Near a threshold, a joint angle can flicker, so each warning has a cooldown. Some warnings, such as arms out of sync, are shown live but not recorded for the AI feedback.
* **The backend exists to protect the API key.** The browser never sees the Gemini key, and the real time work stays on the client for low latency.
* **Thresholds are configurable.** Camera angle and lighting vary, so every threshold can be edited on the settings page and is saved locally.

## Limitations

* Angles are computed in 2D from a single camera, so results depend on camera placement and framing.
* Pose accuracy depends on lighting, clothing, and how much of your body is visible.
* The AI feedback uses a free tier model, so it can be slow or rate limited at times.
* Single user, runs locally, and there is no workout history yet.

## Roadmap

* AI generated workout plans
* A workout scheduler with a calendar
* User accounts and saved workout history
* Support for both left and right variants of more exercises
