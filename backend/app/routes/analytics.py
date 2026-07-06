import datetime
import logging
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import IncidentReport

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/analytics", tags=["analytics"])

@router.get("/summary")
def get_analytics_summary(db: Session = Depends(get_db)):
    try:
        total = db.query(IncidentReport).count()
        if total == 0:
            return {
                "total": 0,
                "active": 0,
                "high_urgency": 0,
                "resolved_ratio": 0.0
            }
            
        active = db.query(IncidentReport).filter(IncidentReport.status.in_(["Open", "In Progress"])).count()
        high_urgency = db.query(IncidentReport).filter(
            IncidentReport.priority.in_(["High", "Critical"]),
            IncidentReport.status != "Resolved"
        ).count()
        resolved = db.query(IncidentReport).filter(IncidentReport.status == "Resolved").count()
        
        resolved_ratio = round((resolved / total) * 100, 2)
        
        return {
            "total": total,
            "active": active,
            "high_urgency": high_urgency,
            "resolved_ratio": resolved_ratio
        }
    except Exception as e:
        logger.error(f"Error fetching analytics summary: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to generate summary: {str(e)}")

@router.get("/categories")
def get_category_distribution(db: Session = Depends(get_db)):
    try:
        results = db.query(
            IncidentReport.category,
            func.count(IncidentReport.id)
        ).group_by(IncidentReport.category).all()
        
        return [{"name": r[0], "value": r[1]} for r in results]
    except Exception as e:
        logger.error(f"Error fetching category distribution: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to fetch category distribution: {str(e)}")

@router.get("/trends")
def get_trends(db: Session = Depends(get_db)):
    try:
        results = db.query(
            func.date(IncidentReport.created_at).label("date_group"),
            func.count(IncidentReport.id)
        ).group_by(func.date(IncidentReport.created_at)).order_by(func.date(IncidentReport.created_at)).all()
        
        trends = []
        for r in results:
            val = r[0]
            if val:
                if isinstance(val, str):
                    try:
                        val = datetime.date.fromisoformat(val)
                    except ValueError:
                        try:
                            val = datetime.datetime.fromisoformat(val).date()
                        except ValueError:
                            pass
                if hasattr(val, "strftime"):
                    date_str = val.strftime("%m/%d")
                else:
                    date_str = str(val)
                trends.append({
                    "date": date_str,
                    "incidents": r[1]
                })
            
        if not trends:
            today = datetime.date.today()
            for i in reversed(range(7)):
                d = today - datetime.timedelta(days=i)
                trends.append({
                    "date": d.strftime("%m/%d"),
                    "incidents": 0
                })
            
        return trends
    except Exception as e:
        logger.error(f"Error fetching trends: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to fetch trends: {str(e)}")
