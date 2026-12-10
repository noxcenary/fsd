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
    city: str

@router.post("/auth/register", status_code=201)
def register(data: Register):
    hashed = bcrypt.hashpw(data.password.encode()[:72], bcrypt.gensalt()).decode()
    try:
        query("""insert into ngos(name,email,password_hash,registration_no,darpan_id,city)
                 values(:name,:email,:h,:registration_no,:darpan_id,:city)""",
              h=hashed, **data.model_dump(exclude={"password"}))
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
    rows = query("select id,name,email,city,role,status from ngos where id=:i", i=uid)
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