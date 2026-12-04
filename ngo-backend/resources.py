from datetime import date
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from auth import approved
from database import query

router = APIRouter()

class Resource(BaseModel):
    title: str
    category: str
    quantity: int = Field(gt=0)
    pickup_location: str
    expiry_date: date | None = None

@router.post("/resources", status_code=201)
def add(data: Resource, ngo=Depends(approved)):
    if data.expiry_date and data.expiry_date < date.today():
        raise HTTPException(400, "Item has expired")
    return query("""insert into resources(owner_id,title,category,quantity,pickup_location,expiry_date)
        values(:o,:title,:category,:quantity,:pickup_location,:expiry_date) returning *""",
        o=ngo["id"], **data.model_dump())[0]

@router.get("/resources")
def browse(ngo=Depends(approved)):
    return query("""select * from resources where status='available'
        and (expiry_date is null or expiry_date >= current_date)""")

@router.post("/resources/{rid}/claim")
def claim(rid: int, ngo=Depends(approved)):
    rows = query("""update resources set status='claimed', claimed_by=:n
        where id=:i and status='available' and owner_id<>:n
        and (expiry_date is null or expiry_date >= current_date) returning *""",
        i=rid, n=ngo["id"])
    if not rows:
        raise HTTPException(409, "Cannot claim this resource")
    return rows[0]

@router.post("/resources/{rid}/complete")
def complete(rid: int, ngo=Depends(approved)):
    rows = query("""update resources set status='completed'
        where id=:i and claimed_by=:n and status='claimed' returning *""", i=rid, n=ngo["id"])
    if not rows:
        raise HTTPException(409, "Nothing to complete")
    return rows[0]

@router.get("/dashboard")
def dashboard(ngo=Depends(approved)):
    return query("select * from resources where owner_id=:n or claimed_by=:n", n=ngo["id"])
