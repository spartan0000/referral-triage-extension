from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel
from app.clients.clients import chat_client 
from pathlib import Path

from fastapi.middleware.cors import CORSMiddleware

BASE_PATH = Path(__file__).resolve().parent
DATA_PATH = BASE_PATH / "data"

with open(DATA_PATH / "referral_guidelines.txt", "r") as f:
    COLONOSCOPY_GUIDELINES = f.read()




class ReferralRequest(BaseModel):
    age: int
    gender: str | None = None
    referral_reason: str
    diagnosis: str
    imaging: str | None = None
    referral_text: str | None = None

class Recommendation(BaseModel):
    recommendation: str
    reason: str

app = FastAPI()

app.mount("/static", StaticFiles(directory="static"), name = "static")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials= True,
    allow_methods=["*"],
    allow_headers=["*"]
)

@app.get("/")
async def root():
    return FileResponse("static/sample.html")


@app.post("/referral")
async def triage_referral(req: ReferralRequest):
    response = await chat_client.responses.parse(
        model = 'gpt-5-mini',
        input = [
            {"role": "system", 
             "content": f"""You are a colonoscopy referral triage agent.  Use the provided guidelines {COLONOSCOPY_GUIDELINES} 
             and make a recommendation as either ACCEPT-2 WEEK, ACCEPT - 6 WEEK, REFER FOR SPECIALIST REVIEW, NEED MORE INFO FROM REFERRING PHYSICIAN.
             Make sure to include a reason for the recommenation in the response.  Format it according to the pydantic model provided"""},
             {"role": "user", "content": f"""Patient: {req.age}, Gender: {req.gender}, Referral Reason: {req.referral_reason}
             Diagnosis: {req.diagnosis}, Imaging: {req.imaging}, Referral Text: {req.referral_text}""" }
        ],
        text_format = Recommendation
        
    )

    return response.output_parsed

#test endpoint only
@app.post("/test")
async def test(req: ReferralRequest):
    return {
        'recommendation': 'ACCEPT-2 WEEK',
        'reason': 'text',
    }

