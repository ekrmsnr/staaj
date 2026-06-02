from sqlalchemy import create_engine, Column, Integer, String, Date, Text, DateTime
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from datetime import datetime

SQLALCHEMY_DATABASE_URL = "sqlite:///./staaj.db"
engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


class Application(Base):
    __tablename__ = "applications"

    id            = Column(Integer, primary_key=True, index=True)
    company       = Column(String, nullable=False)
    position      = Column(String, nullable=False)
    source        = Column(String)           # LinkedIn, Kariyer.net, etc.
    status        = Column(String, default="applied")  # applied, exam, interview, offer, rejected
    applied_date  = Column(Date)
    deadline      = Column(Date)
    next_step_date= Column(Date)
    notes         = Column(Text, default="")
    link          = Column(String, default="")
    created_at    = Column(DateTime, default=datetime.utcnow)
    updated_at    = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db():
    Base.metadata.create_all(bind=engine)
