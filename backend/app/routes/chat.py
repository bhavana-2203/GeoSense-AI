import logging
from typing import List, Optional
from pydantic import BaseModel
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import IncidentReport
from app.services.ai_analysis import client, MODEL_NAME
from google.genai import types

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/chat", tags=["chat"])

class ChatMessage(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    message: str
    history: List[ChatMessage] = []

def get_db_context_summary(db: Session) -> str:
    """Helper to fetch database context for RAG model input."""
    try:
        total = db.query(IncidentReport).count()
        open_count = db.query(IncidentReport).filter(IncidentReport.status == "Open").count()
        ip_count = db.query(IncidentReport).filter(IncidentReport.status == "In Progress").count()
        resolved_count = db.query(IncidentReport).filter(IncidentReport.status == "Resolved").count()
        
        critical_reports = db.query(IncidentReport).filter(
            IncidentReport.priority.in_(["High", "Critical"])
        ).order_by(IncidentReport.created_at.desc()).limit(5).all()
        
        incidents_str = ""
        for r in critical_reports:
            coords = f"({r.latitude:.4f}, {r.longitude:.4f})"
            incidents_str += f"- [{r.priority}] {r.title} ({r.category}) - Status: {r.status}, Coord: {coords}, Date: {r.created_at.strftime('%Y-%m-%d')}\n"
            
        if not incidents_str:
            incidents_str = "- No current high-priority incidents reported.\n"
            
        summary = (
            f"Active Database State:\n"
            f"- Total Registered Incidents: {total}\n"
            f"- Status Overview: {open_count} Open, {ip_count} In Progress, {resolved_count} Resolved\n"
            f"- Urgent Issues list:\n{incidents_str}"
        )
        return summary
    except Exception as e:
        logger.error(f"Error compiling DB context summary: {e}")
        return "Database statistics are currently unavailable."

def _local_fallback_chat(message: str, db_summary: str) -> str:
    """Fallback rules engine for chat when LLM is unavailable."""
    msg = message.lower()
    
    if any(k in msg for k in ["status", "summary", "statistics", "how many", "count"]):
        return (
            "**[LOCAL DATABASE REPORT]**\n\n"
            "Here is the active system metrics summary from database query:\n\n"
            f"{db_summary}\n\n"
            "*Note: Active in offline fallback mode.*"
        )
    
    if any(k in msg for k in ["critical", "high", "urgent", "priority"]):
        return (
            "**[LOCAL DATABASE REPORT]**\n\n"
            "Below are the critical and high-priority cases retrieved:\n\n"
            f"{db_summary}"
        )
        
    return (
        "I am the GeoSense AI Assistant running in local-first fallback mode. "
        "I can help you review complaints or check general metrics. "
        "Here is the database summary:\n\n"
        f"{db_summary}\n\n"
        "To enable full semantic chat support, configure your `GEMINI_API_KEY` in the workspace settings."
    )

@router.post("")
def chat_assistant(payload: ChatRequest, db: Session = Depends(get_db)):
    try:
        db_context = get_db_context_summary(db)
        
        if not client:
            reply = _local_fallback_chat(payload.message, db_context)
            return {"response": reply, "source": "Local Fallback Engine"}
            
        system_instructions = (
            "You are the GeoSense AI Civic Operator assistant, a local-first zero-cost smart dashboard assistant. "
            "Help the administrator/operator process, plan, and analyze civic complaints or spatial concerns. "
            "Always leverage the following active database state to answer user queries with precise data. "
            "Keep responses professional, actionable, and relatively concise.\n\n"
            f"{db_context}"
        )
        
        contents = []
        for h in payload.history:
            role = "user" if h.role == "user" else "model"
            contents.append(types.Content(
                role=role,
                parts=[types.Part.from_text(text=h.content)]
            ))
            
        contents.append(types.Content(
            role="user",
            parts=[types.Part.from_text(text=payload.message)]
        ))
        
        response = client.models.generate_content(
            model=MODEL_NAME,
            contents=contents,
            config=types.GenerateContentConfig(
                system_instruction=system_instructions,
                temperature=0.3
            )
        )
        
        return {"response": response.text, "source": "Gemini AI Engine"}
        
    except Exception as e:
        logger.error(f"Chat assistance failed: {e}")
        fallback_reply = _local_fallback_chat(payload.message, get_db_context_summary(db))
        return {"response": fallback_reply, "source": f"Local Fallback Engine (Error: {str(e)})"}
