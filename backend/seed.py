import datetime
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.database import Base, db_url, IS_SQLITE
from app.models import IncidentReport
from app.services.spatial import create_geojson_point

print("Initializing GeoSense database seeder...")
engine = create_engine(db_url)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
db = SessionLocal()

print("Dropping existing tables to refresh database schemas...")
try:
    Base.metadata.drop_all(bind=engine)
    print("Tables dropped successfully.")
except Exception as e:
    print("Drop tables failed:", e)

print("Creating fresh database tables...")
Base.metadata.create_all(bind=engine)

mock_reports = [
    {
        "title": "Severe Potholes near Benz Circle",
        "description": "Large deep potholes in the middle of the road causing vehicles to swerve dangerously, causing traffic backlog.",
        "category": "Mobility",
        "status": "Open",
        "priority": "High",
        "priority_score": 75.0,
        "latitude": 16.5085,
        "longitude": 80.6475,
        "address": "Benz Circle, Vijayawada, Andhra Pradesh",
        "ai_analysis": {
            "extracted_tags": ["road", "pothole", "safety"],
            "mitigation_steps": "Deploy warning cones and schedule emergency asphalt patchwork.",
            "ai_severity_base": 65.0,
            "density_cluster_count": 2,
            "engine_source": "Gemini AI Engine"
        }
    },
    {
        "title": "Overflowing Garbage Dumpster",
        "description": "Garbage has not been collected for three days. Dumpster is overflowing, attracting stray animals and blocking the pedestrian walk.",
        "category": "Waste Management",
        "status": "Open",
        "priority": "Medium",
        "priority_score": 45.0,
        "latitude": 16.5120,
        "longitude": 80.6235,
        "address": "Gopal Reddy Road, Governorpet, Vijayawada",
        "ai_analysis": {
            "extracted_tags": ["waste", "sanitation", "dumpster"],
            "mitigation_steps": "Dispatch heavy waste collection truck and clean surrounding area.",
            "ai_severity_base": 45.0,
            "density_cluster_count": 0,
            "engine_source": "Gemini AI Engine"
        }
    },
    {
        "title": "Flickering Streetlights on Corner Lane",
        "description": "Streetlight at the corner of the lane is flickering constantly, leaving the pathway completely dark at night.",
        "category": "Utilities",
        "status": "Resolved",
        "priority": "Low",
        "priority_score": 25.0,
        "latitude": 16.5185,
        "longitude": 80.6620,
        "address": "Kamayya Thopu Rd, Patamata, Vijayawada",
        "ai_analysis": {
            "extracted_tags": ["utilities", "streetlight", "lighting"],
            "mitigation_steps": "Replace defective LED bulb fixture on pole #12.",
            "ai_severity_base": 25.0,
            "density_cluster_count": 0,
            "engine_source": "Gemini AI Engine"
        }
    },
    {
        "title": "Drinking Water Pipe Burst",
        "description": "Main water pipeline has burst, causing thousands of gallons of water to flood the street and dropping utility pressure.",
        "category": "Utilities",
        "status": "In Progress",
        "priority": "High",
        "priority_score": 85.0,
        "latitude": 16.5050,
        "longitude": 80.6510,
        "address": "Mahanadu Road, Benz Circle Area, Vijayawada",
        "ai_analysis": {
            "extracted_tags": ["utilities", "water-leak", "flooding"],
            "mitigation_steps": "Shut off main valve immediately and dispatch pipe welding crew.",
            "ai_severity_base": 65.0,
            "density_cluster_count": 2,
            "engine_source": "Gemini AI Engine"
        }
    },
    {
        "title": "Open Manhole near School Gate",
        "description": "A manhole cover is missing right next to the school entrance, posing an extreme immediate safety risk to children.",
        "category": "Hazard",
        "status": "Open",
        "priority": "Critical",
        "priority_score": 95.0,
        "latitude": 16.5035,
        "longitude": 80.6460,
        "address": "Ramachandra Nagar, Vijayawada",
        "ai_analysis": {
            "extracted_tags": ["hazard", "safety", "manhole"],
            "mitigation_steps": "Install temporary barricade over the open hole within 1 hour. Fabricate and install replacement cover.",
            "ai_severity_base": 85.0,
            "density_cluster_count": 2,
            "engine_source": "Gemini AI Engine"
        }
    },
    {
        "title": "Broken Traffic Signal at Junction",
        "description": "Traffic signal light is stuck on red in all directions, causing massive gridlock and near-miss accidents.",
        "category": "Mobility",
        "status": "Resolved",
        "priority": "High",
        "priority_score": 70.0,
        "latitude": 16.4950,
        "longitude": 80.6580,
        "address": "Kanuru Road, Vijayawada",
        "ai_analysis": {
            "extracted_tags": ["mobility", "traffic", "signal"],
            "mitigation_steps": "Dispatch traffic police to direct cars manually and reboot signal controller.",
            "ai_severity_base": 70.0,
            "density_cluster_count": 0,
            "engine_source": "Gemini AI Engine"
        }
    }
]

for rep_data in mock_reports:
    point_geom = create_geojson_point(rep_data["longitude"], rep_data["latitude"])
    report_dict = {
        "title": rep_data["title"],
        "description": rep_data["description"],
        "category": rep_data["category"],
        "status": rep_data["status"],
        "priority": rep_data["priority"],
        "priority_score": rep_data["priority_score"],
        "latitude": rep_data["latitude"],
        "longitude": rep_data["longitude"],
        "address": rep_data["address"],
        "ai_analysis": rep_data["ai_analysis"]
    }
    if not IS_SQLITE:
        report_dict["location"] = point_geom

    report = IncidentReport(**report_dict)
    db.add(report)

db.commit()
db.close()
print("Success: Seeded 6 mock incidents in Vijayawada, India!")
