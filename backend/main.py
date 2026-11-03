from fastapi import FastAPI
from google import genai
from dotenv import load_dotenv
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict
import time
import json

load_dotenv()
app = FastAPI()
client = genai.Client()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

FEEDBACK_PROMPT = "You are a personal workout coach. You will recieve a json summary of the workout, " \
    "including exercise name, target reps and sets, and a description of each set the user did. There will be an " \
    "explanation of every warning triggered, and how many times it triggered. You will not be recieving perfect information " \
    ", it is okay to make inferences but clearly state when you are doing so. Remember to check if they reached the target " \
    "set and reps. Also try to check for trends that show up as the exercise progesses, and keep feedback close to 4-5 sentences. "
class SetInfo(BaseModel):
    model_config = ConfigDict(extra="allow")
    setName: str
    reps: int
    warnings: dict[str, int]

class ExerciseInfo(BaseModel):
    exercise: str
    targetSets: int
    targetReps: int
    sets: list[SetInfo]

@app.post("/feedback")
def getFeedback(exerciseInfo: ExerciseInfo):
#     print("calling AI")
#     model = client.interactions.create(
#     model="gemini-3.8-flash",
#     system_instruction= FEEDBACK_PROMPT
#     ,input=exerciseInfo.model_dump_json()
# )   
#     print("called AI")
    jsonString = exerciseInfo.model_dump_json()
    ans = "dont worry we got" + jsonString
    return {"feedback": ans}

@app.get("/ai_test")
def ai_test():
    start = time.perf_counter()
    print("starting ai_test")
    try:
        interaction = client.interactions.create(
            model="gemini-3.1-flash-lite",
            input="What is 2+2?",
        )
        result = {
            "seconds": round(time.perf_counter() - start, 1),
            "answer": interaction.output_text,
        }
    except Exception as e:
        result = {
            "seconds": round(time.perf_counter() - start, 1),
            "error": f"{type(e).__name__}: {e}",
        }
    print(f"finished ai_test in {result['seconds']}s")
    return result