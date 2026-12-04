from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import database  # loads .env first
import auth, admin, resources, needs, documents

app = FastAPI(title="NGO Resource Link")
app.add_middleware(CORSMiddleware, allow_origins=["http://localhost:3000"],
                   allow_methods=["*"], allow_headers=["*"])
for module in (auth, admin, resources, needs, documents):
    app.include_router(module.router)
   
