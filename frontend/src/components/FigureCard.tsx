import type { Figure } from "../types";

interface Props {
  figure: Figure;
  view: "catalog" | "collection" | "wishlist";
  onEdit?: (figure: Figure) => void;
  onDelete?: (id: number) => void;
  onAddToCollection?: (id: number) => void;
  onToggleWishlist?: (figure: Figure) => void;
}

const conditionLabels: Record<string, string> = {
  mint: "Mint",
  near_mint: "Casi Nuevo",
  good: "Bueno",
  fair: "Regular",
  poor: "Malo",
  loose: "Sin Caja",
  sealed: "Sellado",
};

function PlaceholderImage() {
  return (
    <div className="figure-card__placeholder">
      <svg
        width="48"
        height="48"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
        <circle cx="8.5" cy="8.5" r="1.5" />
        <polyline points="21 15 16 10 5 21" />
      </svg>
      <span>Sin imagen</span>
    </div>
  );
}

export default function FigureCard({
  figure,
  view,
  onEdit,
  onDelete,
  onAddToCollection,
  onToggleWishlist,
}: Props) {
  if (view === "catalog") {
    return (
      <div className="figure-card figure-card--catalog">
        <div className="figure-card__image">
          {figure.image_url ? (
            <img src={figure.image_url} alt={figure.name} />
          ) : (
            <PlaceholderImage />
          )}
        </div>
        <div className="figure-card__body">
          <h3 className="figure-card__name">{figure.name}</h3>
          <div className="figure-card__details">
            <span className="figure-card__tag">{figure.brand}</span>
            <span className="figure-card__tag">{figure.line}</span>
            {figure.year > 0 && (
              <span className="figure-card__tag">{figure.year}</span>
            )}
            {figure.wave && (
              <span className="figure-card__tag figure-card__tag--wave">
                {figure.wave}
              </span>
            )}
          </div>
        </div>
        <div className="figure-card__actions figure-card__actions--catalog">
          <button
            className="btn btn--add-collection"
            onClick={() => figure.id !== undefined && onAddToCollection?.(figure.id)}
            title="Añadir a colección"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Añadir
          </button>
          <button
            className={`btn btn--wishlist-toggle ${figure.wishlist ? "btn--wishlist-active" : ""}`}
            onClick={() => onToggleWishlist?.(figure)}
            title={figure.wishlist ? "Quitar de wishlist" : "Añadir a wishlist"}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill={figure.wishlist ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
            </svg>
          </button>
        </div>
      </div>
    );
  }

  // Collection / Wishlist view
  return (
    <div className="figure-card">
      <div className="figure-card__image">
        {figure.image_url ? (
          <img src={figure.image_url} alt={figure.name} />
        ) : (
          <PlaceholderImage />
        )}
      </div>
      <div className="figure-card__body">
        <h3 className="figure-card__name">{figure.name}</h3>
        <div className="figure-card__details">
          <span className="figure-card__tag">{figure.brand}</span>
          <span className="figure-card__tag">{figure.line}</span>
          {figure.year > 0 && (
            <span className="figure-card__tag">{figure.year}</span>
          )}
          {figure.wave && (
            <span className="figure-card__tag figure-card__tag--wave">
              {figure.wave}
            </span>
          )}
        </div>
        <div className="figure-card__meta">
          <span className="figure-card__condition">
            {conditionLabels[figure.condition] || figure.condition}
          </span>
          <span className="figure-card__value">
            ${figure.value.toLocaleString("es-MX", { minimumFractionDigits: 2 })}
          </span>
        </div>
        {figure.notes && (
          <p className="figure-card__notes">{figure.notes}</p>
        )}
      </div>
      <div className="figure-card__actions">
        <button className="btn btn--edit" onClick={() => onEdit?.(figure)}>
          Editar
        </button>
        <button
          className="btn btn--delete"
          onClick={() => figure.id !== undefined && onDelete?.(figure.id)}
        >
          Eliminar
        </button>
      </div>
    </div>
  );
}
