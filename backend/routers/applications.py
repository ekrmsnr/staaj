from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime

from ..database import get_db, Application
from ..schemas import ApplicationCreate, ApplicationUpdate, ApplicationOut, StatsOut

router = APIRouter(prefix="/applications", tags=["applications"])


@router.get("/", response_model=List[ApplicationOut])
def get_applications(
    status: str = None,
    search: str = None,
    db: Session = Depends(get_db)
):
    q = db.query(Application)
    if status:
        q = q.filter(Application.status == status)
    if search:
        q = q.filter(
            Application.company.ilike(f"%{search}%") |
            Application.position.ilike(f"%{search}%")
        )
    return q.order_by(Application.created_at.desc()).all()


@router.post("/", response_model=ApplicationOut)
def create_application(app: ApplicationCreate, db: Session = Depends(get_db)):
    db_app = Application(**app.model_dump())
    db.add(db_app)
    db.commit()
    db.refresh(db_app)
    return db_app


@router.put("/{app_id}", response_model=ApplicationOut)
def update_application(app_id: int, app: ApplicationUpdate, db: Session = Depends(get_db)):
    db_app = db.query(Application).filter(Application.id == app_id).first()
    if not db_app:
        raise HTTPException(status_code=404, detail="Application not found")
    for k, v in app.model_dump(exclude_unset=True).items():
        setattr(db_app, k, v)
    db_app.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(db_app)
    return db_app


@router.delete("/{app_id}")
def delete_application(app_id: int, db: Session = Depends(get_db)):
    db_app = db.query(Application).filter(Application.id == app_id).first()
    if not db_app:
        raise HTTPException(status_code=404, detail="Application not found")
    db.delete(db_app)
    db.commit()
    return {"ok": True}


@router.get("/stats/summary", response_model=StatsOut)
def get_stats(db: Session = Depends(get_db)):
    all_apps = db.query(Application).all()
    statuses = [a.status for a in all_apps]
    return {
        "total":     len(all_apps),
        "applied":   statuses.count("applied"),
        "exam":      statuses.count("exam"),
        "interview": statuses.count("interview"),
        "offer":     statuses.count("offer"),
        "rejected":  statuses.count("rejected"),
    }
