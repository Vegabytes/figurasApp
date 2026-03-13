import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import Base, engine
from app.routes.figures import router as figures_router

# Crear tablas al iniciar
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Figuras App API",
    description="Backend para gestionar una coleccion de figuras de accion",
    version="1.0.0",
)

# CORS — permitir origenes configurados o cualquier origen en produccion
allowed_origins = os.environ.get("ALLOWED_ORIGINS", "http://localhost:5173").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Registrar rutas
app.include_router(figures_router)


@app.get("/")
def root():
    return {"message": "Figuras App API funcionando"}
