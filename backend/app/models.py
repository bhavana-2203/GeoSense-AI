from sqlalchemy import Column, Integer, String, Text, Float, DateTime, JSON
from app.database import Base, IS_SQLITE
import datetime

class IncidentReport(Base):
    __tablename__ = "incident_reports"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=False)
    category = Column(String(100), nullable=False)
    status = Column(String(50), nullable=False, default="Open")
    priority = Column(String(50), nullable=False, default="Medium")
    priority_score = Column(Float, nullable=False, default=0.0)
    
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    address = Column(String(500), nullable=True)
    
    if not IS_SQLITE:
        from geoalchemy2 import Geometry
        location = Column(Geometry(geometry_type="POINT", srid=4326), nullable=True)
    
    image_url = Column(String(500), nullable=True)
    ai_analysis = Column(JSON, nullable=True)
    
    created_at = Column(DateTime, default=datetime.datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow, nullable=False)
