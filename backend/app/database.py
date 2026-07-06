from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from app.config import settings

db_url = settings.DATABASE_URL
IS_SQLITE = db_url.startswith("sqlite")

if IS_SQLITE or not db_url.startswith("postgresql"):
    db_url = "sqlite:///./geosense.db"
    IS_SQLITE = True

if IS_SQLITE:
    engine = create_engine(
        db_url,
        connect_args={"check_same_thread": False}
    )
else:
    try:
        engine = create_engine(
            db_url,
            pool_pre_ping=True,
        )
        with engine.connect() as conn:
            pass
    except Exception:
        db_url = "sqlite:///./geosense.db"
        IS_SQLITE = True
        engine = create_engine(
            db_url,
            connect_args={"check_same_thread": False}
        )

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
