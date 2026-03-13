import { useState, useMemo } from "react";
import type { Figure } from "../types";
import FigureCard from "./FigureCard";

interface Props {
  figures: Figure[];
  view: "collection" | "wishlist";
  onEdit: (figure: Figure) => void;
  onDelete: (id: number) => void;
}

export default function FigureList({ figures, view, onEdit, onDelete }: Props) {
  const [search, setSearch] = useState("");
  const [brandFilter, setBrandFilter] = useState("");

  const brands = useMemo(() => {
    const set = new Set(figures.map((f) => f.brand));
    return Array.from(set).sort();
  }, [figures]);

  const filtered = useMemo(() => {
    return figures.filter((f) => {
      const matchesSearch =
        !search ||
        f.name.toLowerCase().includes(search.toLowerCase()) ||
        f.line.toLowerCase().includes(search.toLowerCase());
      const matchesBrand = !brandFilter || f.brand === brandFilter;
      return matchesSearch && matchesBrand;
    });
  }, [figures, search, brandFilter]);

  return (
    <div className="figure-list">
      <div className="figure-list__filters">
        <input
          className="filter-input"
          type="text"
          placeholder="Buscar por nombre o linea..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="filter-select"
          value={brandFilter}
          onChange={(e) => setBrandFilter(e.target.value)}
        >
          <option value="">Todas las marcas</option>
          {brands.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <p>
            {view === "collection"
              ? "No hay figuras en tu coleccion. Explora el catalogo para añadir."
              : "No hay figuras en tu wishlist."}
          </p>
        </div>
      ) : (
        <div className="figure-grid">
          {filtered.map((f) => (
            <FigureCard
              key={f.id}
              figure={f}
              view={view}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}
