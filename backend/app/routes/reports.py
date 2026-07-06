import os
import uuid
import logging
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, status
from sqlalchemy.orm import Session
from app.database import get_db
import app.database
from app.models import IncidentReport
from app.services.spatial import create_geojson_point, get_incident_density
from app.services.ai_analysis import analyze_incident_report

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/reports", tags=["reports"])

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

def serialize_report(report: IncidentReport) -> dict:
    """Helper to serialize an IncidentReport model with coords."""
    return {
        "id": report.id,
        "title": report.title,
        "description": report.description,
        "category": report.category,
        "status": report.status,
        "priority": report.priority,
        "priority_score": report.priority_score,
        "longitude": report.longitude,
        "latitude": report.latitude,
        "address": report.address,
        "image_url": report.image_url,
        "ai_analysis": report.ai_analysis,
        "created_at": report.created_at.isoformat() if report.created_at else None,
        "updated_at": report.updated_at.isoformat() if report.updated_at else None,
    }

@router.post("", status_code=status.HTTP_201_CREATED)
async def create_report(
    description: str = Form(...),
    latitude: float = Form(...),
    longitude: float = Form(...),
    address: Optional[str] = Form(None),
    image: Optional[UploadFile] = File(None),
    db: Session = Depends(get_db)
):
    try:
        image_bytes = None
        image_url = None
        
        if image:
            image_bytes = await image.read()
            await image.seek(0)
            
            file_ext = os.path.splitext(image.filename)[1]
            unique_name = f"{uuid.uuid4()}{file_ext}"
            file_path = os.path.join(UPLOAD_DIR, unique_name)
            with open(file_path, "wb") as buffer:
                buffer.write(image_bytes)
            image_url = f"/uploads/{unique_name}"
            logger.info(f"Saved uploaded image to {image_url}")

        ai_res = analyze_incident_report(
            description=description, 
            image_bytes=image_bytes, 
            mime_type=image.content_type if image else None
        )
        
        density_count = get_incident_density(db, longitude=longitude, latitude=latitude, radius_meters=500.0)
        
        ai_severity = ai_res.get("severity_score", 30.0)
        density_multiplier = 10.0
        priority_score = min(ai_severity + (density_count * density_multiplier), 100.0)
        
        if priority_score >= 80.0:
            priority_label = "Critical"
        elif priority_score >= 60.0:
            priority_label = "High"
        elif priority_score >= 40.0:
            priority_label = "Medium"
        else:
            priority_label = "Low"

        point_geom = create_geojson_point(longitude, latitude)
        
        report_data = {
            "title": ai_res.get("title", "Reported Incident"),
            "description": description,
            "category": ai_res.get("category", "Infrastructure"),
            "status": "Open",
            "priority": priority_label,
            "priority_score": priority_score,
            "latitude": latitude,
            "longitude": longitude,
            "address": address,
            "image_url": image_url,
            "ai_analysis": {
                "extracted_tags": ai_res.get("tags", []),
                "mitigation_steps": ai_res.get("mitigation", ""),
                "ai_severity_base": ai_severity,
                "density_cluster_count": density_count,
                "engine_source": ai_res.get("source", "Fallback")
            }
        }
        if not app.database.IS_SQLITE:
            report_data["location"] = point_geom

        new_report = IncidentReport(**report_data)
        
        db.add(new_report)
        db.commit()
        db.refresh(new_report)
        
        logger.info(f"Successfully created report {new_report.id} with priority {priority_label}")
        return serialize_report(new_report)
        
    except Exception as e:
        db.rollback()
        logger.error(f"Error creating report: {e}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to submit incident report: {str(e)}"
        )

@router.get("", response_model=List[dict])
def get_reports(db: Session = Depends(get_db)):
    try:
        reports = db.query(IncidentReport).order_by(IncidentReport.created_at.desc()).all()
        return [serialize_report(r) for r in reports]
    except Exception as e:
        logger.error(f"Error fetching reports: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve reports."
        )

@router.get("/geojson")
def get_reports_geojson(db: Session = Depends(get_db)):
    try:
        reports = db.query(IncidentReport).all()
        features = []
        for r in reports:
            features.append({
                "type": "Feature",
                "geometry": {
                    "type": "Point",
                    "coordinates": [r.longitude, r.latitude]
                },
                "properties": {
                    "id": r.id,
                    "title": r.title,
                    "description": r.description,
                    "category": r.category,
                    "status": r.status,
                    "priority": r.priority,
                    "priority_score": r.priority_score,
                    "address": r.address,
                    "image_url": r.image_url,
                    "mitigation": r.ai_analysis.get("mitigation_steps", "") if r.ai_analysis else "",
                    "tags": r.ai_analysis.get("extracted_tags", []) if r.ai_analysis else [],
                    "created_at": r.created_at.isoformat() if r.created_at else None
                }
            })
            
        return {
            "type": "FeatureCollection",
            "features": features
        }
    except Exception as e:
        logger.error(f"Error generating geojson: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to generate geospatial data."
        )

@router.patch("/{report_id}/status")
def update_report_status(report_id: int, status_update: dict, db: Session = Depends(get_db)):
    try:
        new_status = status_update.get("status")
        if new_status not in ["Open", "In Progress", "Resolved"]:
            raise HTTPException(status_code=400, detail="Invalid status option.")
            
        report = db.query(IncidentReport).filter(IncidentReport.id == report_id).first()
        if not report:
            raise HTTPException(status_code=404, detail="Incident report not found.")
            
        report.status = new_status
        db.commit()
        db.refresh(report)
        return serialize_report(report)
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        logger.error(f"Error updating status: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to update report status."
        )
