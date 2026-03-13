from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict


# --- Esquemas para Figure ---

class FigureCreate(BaseModel):
    """Datos requeridos para crear una figura."""

    name: str
    marca: Optional[str] = None
    linea: Optional[str] = None
    year: Optional[int] = None
    estado: str = "nuevo"                   # nuevo | usado | sin_abrir
    purchase_price: float = 0.0
    current_value: float = 0.0
    image_url: Optional[str] = None
    notes: Optional[str] = None
    in_wishlist: bool = False
    is_catalog: bool = True
    wave: Optional[str] = None


class FigureUpdate(BaseModel):
    """Todos los campos opcionales para actualizar una figura."""

    name: Optional[str] = None
    marca: Optional[str] = None
    linea: Optional[str] = None
    year: Optional[int] = None
    estado: Optional[str] = None
    purchase_price: Optional[float] = None
    current_value: Optional[float] = None
    image_url: Optional[str] = None
    notes: Optional[str] = None
    in_wishlist: Optional[bool] = None
    is_catalog: Optional[bool] = None
    wave: Optional[str] = None


class FigureResponse(BaseModel):
    """Esquema de respuesta con todos los campos, incluido id y created_at."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    marca: Optional[str] = None
    linea: Optional[str] = None
    year: Optional[int] = None
    estado: str
    purchase_price: float
    current_value: float
    image_url: Optional[str] = None
    notes: Optional[str] = None
    in_wishlist: bool
    is_catalog: bool
    wave: Optional[str] = None
    created_at: datetime


class CollectionStats(BaseModel):
    """Estadisticas generales de la coleccion."""

    total_figures: int
    total_value: float
    total_invested: float
    by_brand: dict[str, int]
