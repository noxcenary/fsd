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

RESOURCE_WITH_CONTACTS_SQL = """
    select r.*,
           o.id as owner_ngo_id, o.name as owner_name, o.email as owner_email,
           o.phone as owner_phone, o.city as owner_city,
           c.id as claimer_ngo_id, c.name as claimer_name, c.email as claimer_email,
           c.phone as claimer_phone, c.city as claimer_city
    from resources r
    join ngos o on o.id = r.owner_id
    left join ngos c on c.id = r.claimed_by
"""


def _extract_contact(row, prefix):
    ngo_id = row.get(f"{prefix}_ngo_id")
    if not ngo_id:
        return None
    return {
        "id": ngo_id,
        "name": row.get(f"{prefix}_name"),
        "email": row.get(f"{prefix}_email"),
        "phone": row.get(f"{prefix}_phone"),
        "city": row.get(f"{prefix}_city"),
    }


def _shape_resource(row):
    item = {
        key: value
        for key, value in row.items()
        if not key.startswith("owner_ngo_")
        and not key.startswith("claimer_ngo_")
        and key not in (
            "owner_name", "owner_email", "owner_phone", "owner_city",
            "claimer_name", "claimer_email", "claimer_phone", "claimer_city",
        )
    }
    claimed = item.get("status") in ("claimed", "completed") and item.get("claimed_by")
    item["owner_contact"] = _extract_contact(row, "owner") if claimed else None
    item["claimer_contact"] = _extract_contact(row, "claimer") if claimed else None
    return item


def _get_resource_with_contacts(rid: int):
    rows = query(f"{RESOURCE_WITH_CONTACTS_SQL} where r.id = :i", i=rid)
    return _shape_resource(rows[0]) if rows else None


@router.post("/resources/{rid}/claim")
def claim(rid: int, ngo=Depends(approved)):
    rows = query("""update resources
        set status='claimed', claimed_by=:n, owner_completed=false, claimer_completed=false
        where id=:i and status='available' and owner_id<>:n
        and (expiry_date is null or expiry_date >= current_date) returning id""",
        i=rid, n=ngo["id"])
    if not rows:
        raise HTTPException(409, "Cannot claim this resource")
    return _get_resource_with_contacts(rows[0]["id"])

@router.post("/resources/{rid}/complete")
def complete(rid: int, ngo=Depends(approved)):
    rows = query(
        """select id, owner_id, claimed_by, status
           from resources
           where id = :i and status = 'claimed' and (owner_id = :n or claimed_by = :n)""",
        i=rid,
        n=ngo["id"],
    )
    if not rows:
        raise HTTPException(409, "Nothing to complete")

    resource = rows[0]
    is_owner = resource["owner_id"] == ngo["id"]
    is_claimer = resource["claimed_by"] == ngo["id"]

    updated = query(
        """update resources
           set owner_completed = owner_completed or :is_owner,
               claimer_completed = claimer_completed or :is_claimer,
               status = case
                   when (owner_completed or :is_owner) and (claimer_completed or :is_claimer)
                   then 'completed'
                   else 'claimed'
               end
           where id = :i and status = 'claimed' and (owner_id = :n or claimed_by = :n)
           returning id""",
        i=rid,
        n=ngo["id"],
        is_owner=is_owner,
        is_claimer=is_claimer,
    )
    if not updated:
        raise HTTPException(409, "Nothing to complete")
    return _get_resource_with_contacts(updated[0]["id"])

@router.get("/dashboard")
def dashboard(ngo=Depends(approved)):
    rows = query(
        f"{RESOURCE_WITH_CONTACTS_SQL} where r.owner_id=:n or r.claimed_by=:n order by r.id desc",
        n=ngo["id"],
    )
    return [_shape_resource(row) for row in rows]
