import os
import json
import logging
from typing import Optional, List
from pydantic import BaseModel, Field
from google import genai
from google.genai import types
from google.genai.errors import APIError
from app.config import settings

logger = logging.getLogger(__name__)

class AnalysisResult(BaseModel):
    category: str = Field(description="One of: 'Infrastructure', 'Waste Management', 'Hazard', 'Utilities', 'Mobility'")
    severity_score: float = Field(description="Severity/urgency score from 0 (lowest) to 100 (highest, critical risk)")
    title: str = Field(description="A concise summary of the issue under 8 words")
    tags: List[str] = Field(description="2-5 relevant tags/keywords")
    mitigation: str = Field(description="Actionable municipal or operator response step")

client = None
if settings.GEMINI_API_KEY:
    try:
        client = genai.Client(api_key=settings.GEMINI_API_KEY)
        logger.info("Initialized GenAI Client with configured API key.")
    except Exception as e:
        logger.error(f"Failed to initialize GenAI Client with settings key: {e}")
else:
    try:
        client = genai.Client()
        logger.info("Initialized GenAI Client from environment defaults.")
    except Exception as e:
        logger.warning(f"Could not initialize GenAI Client. Using local fallback parsing. Error: {e}")

MODEL_NAME = "gemini-2.5-flash"

def _local_fallback_analysis(description: str) -> dict:
    """
    Local heuristic parser if Gemini API is unavailable.
    Provides immediate utility with zero external calls.
    """
    desc_lower = description.lower()
    
    category = "Infrastructure"
    severity_score = 30.0
    tags = ["general"]
    mitigation = "Assign inspection team to verify details on-site."
    
    if any(k in desc_lower for k in ["waste", "trash", "garbage", "dump", "litter", "sewage", "bin"]):
        category = "Waste Management"
        severity_score = 45.0
        tags = ["waste", "sanitation"]
        mitigation = "Schedule emergency collection unit and sweep area."
    elif any(k in desc_lower for k in ["fire", "smoke", "wire", "hazard", "dangerous", "spill", "leak", "toxic", "collapse"]):
        category = "Hazard"
        severity_score = 85.0
        tags = ["hazard", "public-safety"]
        mitigation = "Dispatch emergency response crew and establish safety perimeter."
    elif any(k in desc_lower for k in ["water", "pipe", "power", "blackout", "electricity", "gas", "outage", "leak"]):
        category = "Utilities"
        severity_score = 65.0
        tags = ["utilities", "outage"]
        mitigation = "Alert service providers and dispatch technicians to restore utilities."
    elif any(k in desc_lower for k in ["traffic", "road", "pothole", "accident", "sidewalk", "sign", "bridge", "pavement"]):
        category = "Mobility"
        severity_score = 40.0
        tags = ["mobility", "roadworks"]
        mitigation = "Deploy warnings signs and schedule road repair services."
        
    words = description.split()
    title = " ".join(words[:6]) + ("..." if len(words) > 6 else "")
    
    return {
        "category": category,
        "severity_score": severity_score,
        "title": title,
        "tags": tags,
        "mitigation": mitigation,
        "source": "Local Fallback Engine"
    }

def analyze_incident_report(description: str, image_bytes: Optional[bytes] = None, mime_type: Optional[str] = None) -> dict:
    """
    Leverages Gemini 3.5 Flash / 2.5 Flash to parse description and analyze image content.
    Returns structured analysis results. Fallbacks cleanly to local heuristic engine if API fails.
    """
    if not client:
        logger.info("GenAI client not initialized. Using local analysis engine.")
        return _local_fallback_analysis(description)

    prompt = (
        "You are an expert civic analyst for GeoSense AI. "
        "Analyze the citizen report and output structured JSON matching the requested schema. "
        "Report details:\n"
        f"Description: {description}\n\n"
        "Ensure: \n"
        "1. category must be exactly one of: 'Infrastructure', 'Waste Management', 'Hazard', 'Utilities', 'Mobility'.\n"
        "2. severity_score must be a float between 0 and 100.\n"
        "3. title is a concise summary of the issue under 8 words.\n"
        "4. tags is a list of 2-5 strings.\n"
        "5. mitigation is a brief immediate response directive.\n"
    )

    contents = [prompt]
    if image_bytes and mime_type:
        contents.append(
            types.Part.from_bytes(
                data=image_bytes,
                mime_type=mime_type
            )
        )

    try:
        response = client.models.generate_content(
            model=MODEL_NAME,
            contents=contents,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=AnalysisResult,
                temperature=0.1
            ),
        )
        
        parsed = AnalysisResult.model_validate_json(response.text)
        result = parsed.model_dump()
        result["source"] = "Gemini AI Engine"
        return result
    except Exception as e:
        logger.error(f"Gemini API analysis failed: {e}. Falling back to local rules.")
        return _local_fallback_analysis(description)
