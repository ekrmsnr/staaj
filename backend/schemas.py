from pydantic import BaseModel
from typing import Optional
from datetime import date, datetime


class ApplicationBase(BaseModel):
    company:        str
    position:       str
    source:         Optional[str] = ""
    status:         Optional[str] = "applied"
    applied_date:   Optional[date] = None
    deadline:       Optional[date] = None
    next_step_date: Optional[date] = None
    notes:          Optional[str] = ""
    link:           Optional[str] = ""


class ApplicationCreate(ApplicationBase):
    pass


class ApplicationUpdate(ApplicationBase):
    company:  Optional[str] = None
    position: Optional[str] = None


class ApplicationOut(ApplicationBase):
    id:         int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class StatsOut(BaseModel):
    total:      int
    applied:    int
    exam:       int
    interview:  int
    offer:      int
    rejected:   int
