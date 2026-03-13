import { useState, useEffect, useCallback } from "react";
import type { Figure, PaginatedResponse } from "../types";
import { getCatalog, getLines, getBrands, addToCollection } from "../api";
import FigureCard from "./FigureCard";

interface Props {
  onAddedToCollection: () => void;
  onToggleWishlist: (figure: Figure) => void;
}

export default function CatalogBrowser({ onAddedToCollection, onToggleWishlist }: Props) {
  const [figures, setFigures] = useState<Figure[]>([]);
  const [lines, setLines] = useState<string[]>([]);
  const [brands, setBrands] = useState<string[]>([]);
  const [selectedLine, setSelectedLine] = useState("");
  const [selectedBrand, setSelectedBrand] = useState("");
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [addingId, setAddingId] = useState<number | null>(null);
  const [addedIds, setAddedIds] = useState<Set<number>>(new Set());

  const PER_PAGE = 50;

  useEffect(() => {
    getLines().then(setLines).catch(() => {});
    getBrands().then(setBrands).catch(() => {});
  }, []);

  const loadCatalog = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data: PaginatedResponse = await getCatalog({
        line: selectedLine || undefined,
        brand: selectedBrand || undefined,
        search: search || undefined,
        page,
        per_page: PER_PAGE,
      });
      setFigures(data.items);
      setTotalPages(data.pages);
      setTotal(data.total);
    } catch {
      setError("Error al cargar el catalogo.");
    } finally {
      setLoading(false);
    }
  }, [selectedLine, selectedBrand, search, page]);

  useEffect(() => {
    loadCatalog();
  }, [loadCatalog]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearch(searchInput);
    setPage(1);
  };

  const handleLineClick = (line: string) => {
    setSelectedLine(line === selectedLine ? "" : line);
    setPage(1);
  };

  const handleBrandChange = (brand: string) => {
    setSelectedBrand(brand);
    setPage(1);
  };

  const handleAddToCollection = async (id: number) => {
    setAddingId(id);
    try {
      await addToCollection(id);
      setAddedIds((prev) => new Set(prev).add(id));
      onAddedToCollection();
    } catch {
      setError("Error al añadir a la coleccion.");
    } finally {
      setAddingId(null);
    }
  };

  const clearFilters = () => {
    setSelectedLine("");
    setSelectedBrand("");
    setSearch("");
    setSearchInput("");
    setPage(1);
  };

  const hasFilters = selectedLine || selectedBrand || search;

  return (
    <div className="catalog-browser">
      {/* Mobile sidebar toggle */}
      <button
        className="sidebar-toggle"
        onClick={() => setSidebarOpen(!sidebarOpen)}
        aria-label={sidebarOpen ? "Cerrar menu" : "Abrir menu"}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          {sidebarOpen ? (
            <path d="M18 6L6 18M6 6l12 12" />
          ) : (
            <>
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </>
          )}
        </svg>
        Lineas
      </button>

      {/* Sidebar */}
      <aside className={`catalog-sidebar ${sidebarOpen ? "catalog-sidebar--open" : ""}`}>
        <h3 className="catalog-sidebar__title">Lineas</h3>
        <ul className="catalog-sidebar__list">
          {lines.map((line) => (
            <li key={line}>
              <button
                className={`catalog-sidebar__item ${line === selectedLine ? "catalog-sidebar__item--active" : ""}`}
                onClick={() => handleLineClick(line)}
              >
                {line}
              </button>
            </li>
          ))}
        </ul>
        {lines.length === 0 && (
          <p className="catalog-sidebar__empty">Cargando lineas...</p>
        )}
      </aside>

      {/* Main content */}
      <div className="catalog-main">
        {/* Filters bar */}
        <div className="catalog-filters">
          <form className="catalog-search" onSubmit={handleSearchSubmit}>
            <input
              className="filter-input"
              type="text"
              placeholder="Buscar figuras..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
            <button type="submit" className="btn btn--primary catalog-search__btn">
              Buscar
            </button>
          </form>
          <select
            className="filter-select"
            value={selectedBrand}
            onChange={(e) => handleBrandChange(e.target.value)}
          >
            <option value="">Todas las marcas</option>
            {brands.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
          {hasFilters && (
            <button className="btn btn--secondary catalog-clear" onClick={clearFilters}>
              Limpiar filtros
            </button>
          )}
        </div>

        {/* Results info */}
        <div className="catalog-info">
          <span className="catalog-info__count">
            {total} {total === 1 ? "figura" : "figuras"} encontradas
            {selectedLine && <span className="catalog-info__filter"> en <strong>{selectedLine}</strong></span>}
          </span>
        </div>

        {/* Error */}
        {error && (
          <div className="error-banner">
            <p>{error}</p>
            <button onClick={() => setError(null)}>Cerrar</button>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="catalog-loading">
            <div className="catalog-loading__spinner" />
            <p>Cargando catalogo...</p>
          </div>
        )}

        {/* Grid */}
        {!loading && figures.length === 0 && (
          <div className="empty-state">
            <p>No se encontraron figuras con los filtros seleccionados.</p>
          </div>
        )}

        {!loading && figures.length > 0 && (
          <div className="figure-grid figure-grid--catalog">
            {figures.map((f) => (
              <div key={f.id} className={`catalog-card-wrapper ${addingId === f.id ? "catalog-card-wrapper--adding" : ""} ${addedIds.has(f.id!) ? "catalog-card-wrapper--added" : ""}`}>
                <FigureCard
                  figure={f}
                  view="catalog"
                  onAddToCollection={handleAddToCollection}
                  onToggleWishlist={onToggleWishlist}
                />
                {addedIds.has(f.id!) && (
                  <div className="catalog-card-added-badge">Añadida</div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="pagination">
            <button
              className="btn btn--secondary pagination__btn"
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
            >
              Anterior
            </button>
            <div className="pagination__pages">
              {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                let pageNum: number;
                if (totalPages <= 7) {
                  pageNum = i + 1;
                } else if (page <= 4) {
                  pageNum = i + 1;
                } else if (page >= totalPages - 3) {
                  pageNum = totalPages - 6 + i;
                } else {
                  pageNum = page - 3 + i;
                }
                return (
                  <button
                    key={pageNum}
                    className={`pagination__page ${pageNum === page ? "pagination__page--active" : ""}`}
                    onClick={() => setPage(pageNum)}
                  >
                    {pageNum}
                  </button>
                );
              })}
            </div>
            <button
              className="btn btn--secondary pagination__btn"
              disabled={page >= totalPages}
              onClick={() => setPage(page + 1)}
            >
              Siguiente
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
