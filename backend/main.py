from fastapi import FastAPI, HTTPException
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
    try:
        AICall = client.interactions.create(
            model="gemini-3.1-flash-lite",
            system_instruction= FEEDBACK_PROMPT,
            input=exerciseInfo.model_dump_json()
        )   
    except Exception as e:
        raise HTTPException(status_code=503, detail=f"AI call failed: {e}")
    
    return {"feedback": AICall.output_text}
