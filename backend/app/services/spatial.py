import logging
import math
from sqlalchemy.orm import Session
import app.database

logger = logging.getLogger(__name__)

def create_geojson_point(longitude: float, latitude: float):
    """
    Helper to convert coordinates into GeoAlchemy2 geometry point on Postgres.
    """
    if app.database.IS_SQLITE:
        return None
    try:
        from geoalchemy2.shape import from_shape
        from shapely.geometry import Point
        point = Point(longitude, latitude)
        return from_shape(point, srid=4326)
    except Exception as e:
        logger.error(f"Error creating point geometry: {e}")
        return None

def haversine_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """
    Calculate the great circle distance between two points in meters.
    """
    r_lat1, r_lon1, r_lat2, r_lon2 = map(math.radians, [lat1, lon1, lat2, lon2])
    dlon = r_lon2 - r_lon1
    dlat = r_lat2 - r_lat1
    a = math.sin(dlat/2)**2 + math.cos(r_lat1) * math.cos(r_lat2) * math.sin(dlon/2)**2
    c = 2 * math.asin(math.sqrt(a))
    r = 6371000
    return c * r

def get_incident_density(db: Session, longitude: float, latitude: float, radius_meters: float = 500.0) -> int:
    """
    Queries density of prior reports.
    Uses PostGIS ST_DWithin if on PostgreSQL, otherwise falls back to a Python-based Haversine distance filter.
    """
    from app.models import IncidentReport
    
    if not app.database.IS_SQLITE:
        try:
            from sqlalchemy import func, cast
            from geoalchemy2 import Geography
            point_geom = create_geojson_point(longitude, latitude)
            if point_geom is not None:
                count = db.query(IncidentReport).filter(
                    func.ST_DWithin(
                        cast(IncidentReport.location, Geography),
                        cast(point_geom, Geography),
                        radius_meters
                    )
                ).count()
                return count
        except Exception as e:
            logger.warning(f"PostGIS query failed, falling back to python calculations: {e}")

    try:
        reports = db.query(IncidentReport).all()
        count = 0
        for r in reports:
            dist = haversine_distance(latitude, longitude, r.latitude, r.longitude)
            if dist <= radius_meters:
                count += 1
        return count
    except Exception as e:
        logger.error(f"Error calculating SQLite python-based spatial density: {e}")
        return 0
