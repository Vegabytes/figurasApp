from datetime import datetime, timezone

from sqlalchemy import Boolean, Column, Float, Integer, String, DateTime

from app.database import Base


class Figure(Base):
    """Modelo de figura de accion coleccionable."""

    __tablename__ = "figures"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False, index=True)
    marca = Column(String, nullable=True, index=True)          # brand
    linea = Column(String, nullable=True, index=True)          # line / series
    year = Column(Integer, nullable=True)
    estado = Column(String, default="nuevo")                   # nuevo | usado | sin_abrir
    purchase_price = Column(Float, default=0.0)
    current_value = Column(Float, default=0.0)
    image_url = Column(String, nullable=True)
    notes = Column(String, nullable=True)
    in_wishlist = Column(Boolean, default=False)
    is_catalog = Column(Boolean, default=True)               # True = catalog entry, False = user-owned
    wave = Column(String, nullable=True)                     # wave / sub-series from JSON data
    created_at = Column(
        DateTime,
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )
