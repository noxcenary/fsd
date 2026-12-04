from fastapi import APIRouter, Depends, HTTPException
from auth import current_ngo
from database import query

def admin_only(user=Depends(current_ngo)):
    if user["role"] != "admin":
        raise HTTPException(403, "Admins only")

router = APIRouter(prefix="/admin", dependencies=[Depends(admin_only)])

@router.get("/pending")
def pending():
    return query("select id,name,email,registration_no,darpan_id,city from ngos where status='pending'")

@router.patch("/ngos/{ngo_id}")
def verify(ngo_id: int, approve: bool):
    rows = query("update ngos set status=:s where id=:i returning id,status",
                 s="approved" if approve else "rejected", i=ngo_id)
    if not rows:
        raise HTTPException(404, "NGO not found")
    return rows[0]