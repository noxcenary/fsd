from fastapi import APIRouter, Depends, HTTPException
from auth import current_ngo
from database import query

def admin_only(user=Depends(current_ngo)):
    if user["role"] != "admin":
        raise HTTPException(403, "Admins only")

router = APIRouter(prefix="/admin", dependencies=[Depends(admin_only)])

@router.get("/pending")
def pending():
    return query("select id,name,email,phone,registration_no,darpan_id,city from ngos where status='pending'")

REQUIRED = {"registration", "pan", "authorisation"}

@router.patch("/ngos/{ngo_id}")
def verify(ngo_id: int, approve: bool):
    ngo = query("select darpan_id from ngos where id=:i", i=ngo_id)
    if not ngo:
        raise HTTPException(404, "NGO not found")
    if approve:
        have = {r["doc_type"] for r in
                query("select doc_type from documents where ngo_id=:i", i=ngo_id)}
        missing = sorted(REQUIRED - have)
        if not ngo[0]["darpan_id"]:
            missing.append("darpan_id")
        if missing:
            raise HTTPException(409, "Missing: " + ", ".join(missing))
    return query("update ngos set status=:s where id=:i returning id,status",
                 s="approved" if approve else "rejected", i=ngo_id)[0]