from typing import Literal
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from auth import approved
from database import query

router = APIRouter(prefix="/needs", tags=["needs"])

class Need(BaseModel):
    item: str = Field(min_length=2)
    category: Literal["food", "health", "education", "shelter", "clothing", "household"]
    quantity: int = Field(gt=0)
    urgency: Literal["low", "medium", "high"] = "medium"

@router.post("", status_code=201)
def add_need(data: Need, ngo=Depends(approved)):
    return query("""insert into needs(ngo_id,ngo_name,item,category,quantity,urgency,city)
        values(:i,:n,:item,:category,:quantity,:urgency,:city) returning *""",
        i=ngo["id"], n=ngo["name"], city=ngo["city"], **data.model_dump())[0]

@router.get("")
def list_needs(category: str = ""):
    return query("""select * from needs
        where status='open' and (:c = '' or category = :c)
        order by case urgency when 'high' then 1 when 'medium' then 2 else 3 end, id desc""",
        c=category)

@router.get("/mine")
def my_needs(ngo=Depends(approved)):
    return query("select * from needs where ngo_id=:i order by id desc", i=ngo["id"])

@router.get("/{need_id}/matches")
def matches(need_id: int, ngo=Depends(approved)):
    return query("""select r.* from resources r join needs n on lower(r.category)=n.category
        where n.id=:id and n.ngo_id=:i and n.status='open'
        and r.status='available' and r.owner_id<>:i
        and (r.expiry_date is null or r.expiry_date >= current_date)
        order by (lower(r.pickup_location)=lower(n.city)) desc, r.id""",
        id=need_id, i=ngo["id"])

@router.post("/{need_id}/close")
def close(need_id: int, ngo=Depends(approved)):
    rows = query("""update needs set status='closed'
        where id=:id and ngo_id=:i and status='open' returning *""", id=need_id, i=ngo["id"])
    if not rows:
        raise HTTPException(409, "Cannot close this need")
    return rows[0]