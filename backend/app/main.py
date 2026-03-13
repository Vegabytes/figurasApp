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

# CORS — permitir el frontend en Vite (localhost:5173)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Registrar rutas
app.include_router(figures_router)


@app.get("/")
def root():
    return {"message": "Figuras App API funcionando"}
