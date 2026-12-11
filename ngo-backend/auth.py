import os
from datetime import datetime, timedelta, timezone
import bcrypt, jwt
from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy.exc import IntegrityError
from database import query

router = APIRouter()
oauth2 = OAuth2PasswordBearer(tokenUrl="/auth/login")
SECRET = os.environ["JWT_SECRET"]

class Register(BaseModel):
    name: str
    email: EmailStr
    password: str = Field(min_length=8, max_length=64)
    registration_no: str
    darpan_id: str | None = None
    phone: str | None = Field(default=None, max_length=30)
    city: str


class ProfileUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=120)
    darpan_id: str | None = None
    phone: str | None = Field(default=None, max_length=30)
    city: str | None = Field(default=None, min_length=2, max_length=80)

@router.post("/auth/register", status_code=201)
def register(data: Register):
    hashed = bcrypt.hashpw(data.password.encode()[:72], bcrypt.gensalt()).decode()
    payload = data.model_dump(exclude={"password"})
    payload["phone"] = (payload.get("phone") or "").strip() or None
    try:
        query("""insert into ngos(name,email,password_hash,registration_no,darpan_id,phone,city)
                 values(:name,:email,:h,:registration_no,:darpan_id,:phone,:city)""",
              h=hashed, **payload)
    except IntegrityError:
        raise HTTPException(409, "Email or registration number already used")
    return {"message": "Registered. Waiting for approval."}

@router.post("/auth/login")
def login(form: OAuth2PasswordRequestForm = Depends()):
    rows = query("select id,password_hash from ngos where email=:e", e=form.username)
    if not rows or not bcrypt.checkpw(form.password.encode()[:72], rows[0]["password_hash"].encode()):
        raise HTTPException(401, "Wrong email or password")
    exp = datetime.now(timezone.utc) + timedelta(hours=8)
    token = jwt.encode({"sub": str(rows[0]["id"]), "exp": exp}, SECRET, algorithm="HS256")
    return {"access_token": token, "token_type": "bearer"}

def current_ngo(token: str = Depends(oauth2)):
    try:
        uid = int(jwt.decode(token, SECRET, algorithms=["HS256"])["sub"])
    except jwt.PyJWTError:
        raise HTTPException(401, "Invalid or expired token")
    rows = query("select id,name,email,phone,city,darpan_id,role,status from ngos where id=:i", i=uid)
    if not rows:
        raise HTTPException(401, "Account not found")
    return rows[0]

def approved(ngo=Depends(current_ngo)):
    if ngo["status"] != "approved":
        raise HTTPException(403, "Awaiting verification")
    return ngo

@router.get("/me")
def me(ngo=Depends(current_ngo)):
    return ngo


@router.patch("/me")
def update_me(data: ProfileUpdate, ngo=Depends(current_ngo)):
    """Let NGOs update editable profile details (approved NGOs may only update phone)."""
    if ngo["role"] == "admin":
        raise HTTPException(403, "Admin accounts cannot be edited here")

    fields = data.model_dump(exclude_unset=True)
    if ngo["status"] == "approved":
        disallowed = set(fields) - {"phone"}
        if disallowed:
            raise HTTPException(409, "Verified NGOs can only update their contact phone here")

    for key in ("name", "city"):
        if key in fields:
            value = (fields[key] or "").strip()
            if value:
                fields[key] = value
            else:
                fields.pop(key)
    for key in ("darpan_id", "phone"):
        if key in fields:
            fields[key] = (fields[key] or "").strip() or None
    if not fields:
        return ngo

    assignments = ", ".join(f"{column} = :{column}" for column in fields)
    query(f"update ngos set {assignments} where id=:id", id=ngo["id"], **fields)
    return query(
        "select id,name,email,phone,city,darpan_id,role,status from ngos where id=:i",
        i=ngo["id"],
    )[0]


@router.post("/verification/reapply")
def reapply(ngo=Depends(current_ngo)):
    """Put a rejected NGO back into the admin review queue without contacting us."""
    if ngo["role"] == "admin":
        raise HTTPException(400, "Admin accounts do not need verification")
    if ngo["status"] == "approved":
        raise HTTPException(409, "This NGO is already verified")
    if ngo["status"] == "pending":
        return {
            "message": "Your application is already waiting for review.",
            "status": "pending",
        }

    have = {
        row["doc_type"]
        for row in query("select doc_type from documents where ngo_id=:i", i=ngo["id"])
    }
    required_docs = {"registration", "pan", "authorisation"}
    missing = sorted(required_docs - have)
    if not ngo["darpan_id"]:
        missing.append("darpan_id")
    if missing:
        raise HTTPException(409, "Complete these first: " + ", ".join(missing))

    query("update ngos set status='pending' where id=:i", i=ngo["id"])
    return {
        "message": "Application resubmitted. An admin will review it again.",
        "status": "pending",
    }