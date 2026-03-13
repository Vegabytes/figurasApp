from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Figure
from app.schemas import CollectionStats, FigureCreate, FigureResponse, FigureUpdate

router = APIRouter(prefix="/api/figures", tags=["figures"])


# ── Estadisticas (debe ir ANTES de /{figure_id} para que no colisione) ──

@router.get("/stats", response_model=CollectionStats)
def get_stats(db: Session = Depends(get_db)):
    """Devuelve estadisticas generales de la coleccion."""
    figures = db.query(Figure).filter(Figure.in_wishlist == False).all()

    total_figures = len(figures)
    total_value = sum(f.current_value or 0 for f in figures)
    total_invested = sum(f.purchase_price or 0 for f in figures)

    # Conteo por marca
    by_brand: dict[str, int] = {}
    for f in figures:
        brand = f.marca or "Sin marca"
        by_brand[brand] = by_brand.get(brand, 0) + 1

    return CollectionStats(
        total_figures=total_figures,
        total_value=total_value,
        total_invested=total_invested,
        by_brand=by_brand,
    )


# ── Catalogo: listar entradas de catalogo ──

@router.get("/catalog", response_model=list[FigureResponse])
def list_catalog(
    marca: Optional[str] = Query(None, description="Filtrar por marca"),
    linea: Optional[str] = Query(None, description="Filtrar por linea"),
    wave: Optional[str] = Query(None, description="Filtrar por wave"),
    year: Optional[int] = Query(None, description="Filtrar por año"),
    search: Optional[str] = Query(None, description="Buscar por nombre"),
    db: Session = Depends(get_db),
):
    """Lista las figuras del catalogo (is_catalog=True) con filtros opcionales."""
    query = db.query(Figure).filter(Figure.is_catalog == True)

    if marca is not None:
        query = query.filter(Figure.marca == marca)
    if linea is not None:
        query = query.filter(Figure.linea == linea)
    if wave is not None:
        query = query.filter(Figure.wave == wave)
    if year is not None:
        query = query.filter(Figure.year == year)
    if search is not None:
        query = query.filter(Figure.name.ilike(f"%{search}%"))

    return query.order_by(Figure.linea, Figure.year, Figure.name).all()


# ── Coleccion del usuario ──

@router.get("/collection", response_model=list[FigureResponse])
def list_collection(
    marca: Optional[str] = Query(None, description="Filtrar por marca"),
    linea: Optional[str] = Query(None, description="Filtrar por linea"),
    db: Session = Depends(get_db),
):
    """Lista las figuras de la coleccion del usuario (is_catalog=False)."""
    query = db.query(Figure).filter(Figure.is_catalog == False)

    if marca is not None:
        query = query.filter(Figure.marca == marca)
    if linea is not None:
        query = query.filter(Figure.linea == linea)

    return query.order_by(Figure.created_at.desc()).all()


# ── Lineas unicas disponibles ──

@router.get("/lines", response_model=list[str])
def list_lines(db: Session = Depends(get_db)):
    """Devuelve todas las lineas unicas disponibles."""
    rows = (
        db.query(Figure.linea)
        .filter(Figure.linea.isnot(None))
        .distinct()
        .order_by(Figure.linea)
        .all()
    )
    return [r[0] for r in rows]


# ── Marcas unicas disponibles ──

@router.get("/brands", response_model=list[str])
def list_brands(db: Session = Depends(get_db)):
    """Devuelve todas las marcas unicas disponibles."""
    rows = (
        db.query(Figure.marca)
        .filter(Figure.marca.isnot(None))
        .distinct()
        .order_by(Figure.marca)
        .all()
    )
    return [r[0] for r in rows]


# ── Copiar entrada de catalogo a la coleccion del usuario ──

@router.post("/catalog/{catalog_id}/add-to-collection", response_model=FigureResponse, status_code=201)
def add_catalog_to_collection(catalog_id: int, db: Session = Depends(get_db)):
    """Copia una entrada del catalogo a la coleccion personal del usuario."""
    catalog_entry = db.query(Figure).filter(Figure.id == catalog_id, Figure.is_catalog == True).first()
    if not catalog_entry:
        raise HTTPException(status_code=404, detail="Entrada de catalogo no encontrada")

    new_figure = Figure(
        name=catalog_entry.name,
        marca=catalog_entry.marca,
        linea=catalog_entry.linea,
        year=catalog_entry.year,
        wave=catalog_entry.wave,
        notes=catalog_entry.notes,
        estado="nuevo",
        purchase_price=0.0,
        current_value=0.0,
        image_url=catalog_entry.image_url,
        in_wishlist=False,
        is_catalog=False,
    )
    db.add(new_figure)
    db.commit()
    db.refresh(new_figure)
    return new_figure


# ── Listar figuras con filtros opcionales ──

@router.get("/", response_model=list[FigureResponse])
def list_figures(
    marca: Optional[str] = Query(None, description="Filtrar por marca"),
    linea: Optional[str] = Query(None, description="Filtrar por linea"),
    wishlist: Optional[bool] = Query(None, description="Filtrar por wishlist"),
    db: Session = Depends(get_db),
):
    """Lista todas las figuras con filtros opcionales."""
    query = db.query(Figure)

    if marca is not None:
        query = query.filter(Figure.marca == marca)
    if linea is not None:
        query = query.filter(Figure.linea == linea)
    if wishlist is not None:
        query = query.filter(Figure.in_wishlist == wishlist)

    return query.order_by(Figure.created_at.desc()).all()


# ── Obtener una figura por ID ──

@router.get("/{figure_id}", response_model=FigureResponse)
def get_figure(figure_id: int, db: Session = Depends(get_db)):
    """Obtiene una figura por su ID."""
    figure = db.query(Figure).filter(Figure.id == figure_id).first()
    if not figure:
        raise HTTPException(status_code=404, detail="Figura no encontrada")
    return figure


# ── Crear una figura ──

@router.post("/", response_model=FigureResponse, status_code=201)
def create_figure(data: FigureCreate, db: Session = Depends(get_db)):
    """Crea una nueva figura en la coleccion."""
    figure = Figure(**data.model_dump())
    db.add(figure)
    db.commit()
    db.refresh(figure)
    return figure


# ── Actualizar una figura ──

@router.put("/{figure_id}", response_model=FigureResponse)
def update_figure(figure_id: int, data: FigureUpdate, db: Session = Depends(get_db)):
    """Actualiza los campos enviados de una figura existente."""
    figure = db.query(Figure).filter(Figure.id == figure_id).first()
    if not figure:
        raise HTTPException(status_code=404, detail="Figura no encontrada")

    # Solo actualizar campos que se enviaron (no None)
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(figure, field, value)

    db.commit()
    db.refresh(figure)
    return figure


# ── Eliminar una figura ──

@router.delete("/{figure_id}", status_code=204)
def delete_figure(figure_id: int, db: Session = Depends(get_db)):
    """Elimina una figura de la coleccion."""
    figure = db.query(Figure).filter(Figure.id == figure_id).first()
    if not figure:
        raise HTTPException(status_code=404, detail="Figura no encontrada")

    db.delete(figure)
    db.commit()
