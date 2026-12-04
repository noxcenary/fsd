from typing import Literal
from fastapi import APIRouter, Depends, File, HTTPException, Response, UploadFile
from auth import current_ngo
from admin import admin_only
from database import query

router = APIRouter(tags=["documents"])
MAX = 2 * 1024 * 1024
DocType = Literal["registration", "pan", "authorisation",
                  "tax_12a_80g", "fcra", "address", "annual_report"]

@router.post("/documents/{doc_type}", status_code=201)
def upload(doc_type: DocType, file: UploadFile = File(...), ngo=Depends(current_ngo)):
    if ngo["status"] == "approved":
        raise HTTPException(409, "Already verified. Contact the admin to change documents")
    data = file.file.read(MAX + 1)
    if len(data) > MAX:
        raise HTTPException(413, "File must be 2 MB or smaller")
    if not data.startswith(b"%PDF-"):
        raise HTTPException(400, "Only PDF files are allowed")
    query("""insert into documents(ngo_id,doc_type,filename,content)
        values(:i,:t,:f,:c) on conflict (ngo_id,doc_type) do update
        set filename=excluded.filename, content=excluded.content, uploaded_at=now()""",
        i=ngo["id"], t=doc_type, f=file.filename, c=data)
    return {"message": f"{doc_type} uploaded"}

@router.get("/documents/mine")
def mine(ngo=Depends(current_ngo)):
    return query("select doc_type,filename,uploaded_at from documents where ngo_id=:i", i=ngo["id"])

@router.get("/admin/ngos/{ngo_id}/documents", dependencies=[Depends(admin_only)])
def list_docs(ngo_id: int):
    return query("select doc_type,filename,uploaded_at from documents where ngo_id=:i", i=ngo_id)

@router.get("/admin/ngos/{ngo_id}/documents/{doc_type}", dependencies=[Depends(admin_only)])
def download(ngo_id: int, doc_type: DocType):
    rows = query("select content from documents where ngo_id=:i and doc_type=:t",
                 i=ngo_id, t=doc_type)
    if not rows:
        raise HTTPException(404, "Document not found")
    return Response(bytes(rows[0]["content"]), media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="ngo{ngo_id}_{doc_type}.pdf"'})