import { useState, useEffect, useMemo } from "react";
import type { Figure, Stats } from "./types";
import {
  getFigures,
  createFigure,
  updateFigure,
  deleteFigure,
  getStats,
} from "./api";
import FigureList from "./components/FigureList";
import FigureForm from "./components/FigureForm";
import CatalogBrowser from "./components/CatalogBrowser";
import "./App.css";

type Tab = "catalog" | "collection" | "wishlist";

function App() {
  const [figures, setFigures] = useState<Figure[]>([]);
  const [tab, setTab] = useState<Tab>("catalog");
  const [showForm, setShowForm] = useState(false);
  const [editingFigure, setEditingFigure] = useState<Figure | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);

  const loadFigures = async () => {
    try {
      const data = await getFigures();
      setFigures(data);
      setError(null);
    } catch {
      setError("No se pudo conectar con el servidor.");
    }
  };

  const loadStats = async () => {
    try {
      const data = await getStats();
      setStats(data);
    } catch {
      // Stats endpoint might not be available yet, use local data
    }
  };

  useEffect(() => {
    loadFigures();
    loadStats();
  }, []);

  const collection = useMemo(
    () => figures.filter((f) => !f.wishlist),
    [figures]
  );
  const wishlist = useMemo(
    () => figures.filter((f) => f.wishlist),
    [figures]
  );

  const totalValue = useMemo(
    () => collection.reduce((sum, f) => sum + f.value, 0),
    [collection]
  );

  const handleAdd = () => {
    setEditingFigure(null);
    setShowForm(true);
  };

  const handleEdit = (figure: Figure) => {
    setEditingFigure(figure);
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("¿Eliminar esta figura?")) return;
    try {
      await deleteFigure(id);
      await loadFigures();
      loadStats();
    } catch {
      setError("Error al eliminar la figura.");
    }
  };

  const handleSubmit = async (data: Omit<Figure, "id">) => {
    try {
      if (tab === "wishlist" && !editingFigure) {
        data.wishlist = true;
      }
      if (editingFigure?.id !== undefined) {
        await updateFigure(editingFigure.id, data);
      } else {
        await createFigure(data);
      }
      setShowForm(false);
      setEditingFigure(null);
      await loadFigures();
      loadStats();
    } catch {
      setError("Error al guardar la figura.");
    }
  };

  const handleAddedToCollection = () => {
    loadFigures();
    loadStats();
  };

  const handleToggleWishlist = async (figure: Figure) => {
    if (figure.id === undefined) return;
    try {
      await updateFigure(figure.id, { wishlist: !figure.wishlist });
      await loadFigures();
      loadStats();
    } catch {
      setError("Error al actualizar wishlist.");
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>Mi Coleccion de Figuras</h1>
        <p className="app-header__subtitle">
          Catalogo completo y gestion de tu coleccion
        </p>
      </header>

      <div className="stats-bar">
        <div className="stat">
          <span className="stat__value">
            {stats?.total_catalog ?? "..."}
          </span>
          <span className="stat__label">En Catalogo</span>
        </div>
        <div className="stat">
          <span className="stat__value">
            {stats?.total_collection ?? collection.length}
          </span>
          <span className="stat__label">En Coleccion</span>
        </div>
        <div className="stat">
          <span className="stat__value">
            {stats?.total_wishlist ?? wishlist.length}
          </span>
          <span className="stat__label">En Wishlist</span>
        </div>
        <div className="stat">
          <span className="stat__value">
            $
            {(stats?.total_value ?? totalValue).toLocaleString("es-MX", {
              minimumFractionDigits: 2,
            })}
          </span>
          <span className="stat__label">Valor Total</span>
        </div>
      </div>

      <nav className="tabs">
        <button
          className={`tab ${tab === "catalog" ? "tab--active" : ""}`}
          onClick={() => setTab("catalog")}
        >
          Catalogo
        </button>
        <button
          className={`tab ${tab === "collection" ? "tab--active" : ""}`}
          onClick={() => setTab("collection")}
        >
          Mi Coleccion
        </button>
        <button
          className={`tab ${tab === "wishlist" ? "tab--active" : ""}`}
          onClick={() => setTab("wishlist")}
        >
          Wishlist
        </button>
        {(tab === "collection" || tab === "wishlist") && (
          <button className="btn btn--primary btn--add" onClick={handleAdd}>
            + Agregar Figura
          </button>
        )}
      </nav>

      {error && (
        <div className="error-banner">
          <p>{error}</p>
          <button onClick={() => setError(null)}>Cerrar</button>
        </div>
      )}

      <main className="main-content">
        {tab === "catalog" && (
          <CatalogBrowser
            onAddedToCollection={handleAddedToCollection}
            onToggleWishlist={handleToggleWishlist}
          />
        )}
        {tab === "collection" && (
          <FigureList
            figures={collection}
            view="collection"
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        )}
        {tab === "wishlist" && (
          <FigureList
            figures={wishlist}
            view="wishlist"
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        )}
      </main>

      {showForm && (
        <FigureForm
          figure={editingFigure}
          onSubmit={handleSubmit}
          onCancel={() => {
            setShowForm(false);
            setEditingFigure(null);
          }}
        />
      )}
    </div>
  );
}

export default App;
