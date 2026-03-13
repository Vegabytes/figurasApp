import { useState, useEffect } from "react";
import type { Figure } from "../types";

interface Props {
  figure?: Figure | null;
  onSubmit: (figure: Omit<Figure, "id">) => void;
  onCancel: () => void;
}

const emptyFigure: Omit<Figure, "id"> = {
  name: "",
  brand: "",
  line: "",
  year: new Date().getFullYear(),
  condition: "good",
  value: 0,
  wishlist: false,
  notes: "",
  image_url: "",
};

export default function FigureForm({ figure, onSubmit, onCancel }: Props) {
  const [form, setForm] = useState<Omit<Figure, "id">>(emptyFigure);

  useEffect(() => {
    if (figure) {
      const { id: _, ...rest } = figure as Figure & { id: number };
      void _;
      setForm(rest);
    } else {
      setForm(emptyFigure);
    }
  }, [figure]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]:
        type === "checkbox"
          ? (e.target as HTMLInputElement).checked
          : type === "number"
          ? Number(value)
          : value,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <div className="modal-overlay">
      <form className="figure-form" onSubmit={handleSubmit}>
        <h2>{figure ? "Editar Figura" : "Nueva Figura"}</h2>

        <div className="form-grid">
          <div className="form-group">
            <label htmlFor="name">Nombre *</label>
            <input
              id="name"
              name="name"
              value={form.name}
              onChange={handleChange}
              required
              placeholder="Ej: Goku Super Saiyan"
            />
          </div>

          <div className="form-group">
            <label htmlFor="brand">Marca *</label>
            <input
              id="brand"
              name="brand"
              value={form.brand}
              onChange={handleChange}
              required
              placeholder="Ej: Bandai, Hasbro"
            />
          </div>

          <div className="form-group">
            <label htmlFor="line">Línea *</label>
            <input
              id="line"
              name="line"
              value={form.line}
              onChange={handleChange}
              required
              placeholder="Ej: S.H. Figuarts"
            />
          </div>

          <div className="form-group">
            <label htmlFor="year">Año</label>
            <input
              id="year"
              name="year"
              type="number"
              min={1950}
              max={2030}
              value={form.year}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label htmlFor="condition">Condición</label>
            <select
              id="condition"
              name="condition"
              value={form.condition}
              onChange={handleChange}
            >
              <option value="sealed">Sellado</option>
              <option value="mint">Mint</option>
              <option value="near_mint">Casi Nuevo</option>
              <option value="good">Bueno</option>
              <option value="fair">Regular</option>
              <option value="poor">Malo</option>
              <option value="loose">Sin Caja</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="value">Valor ($)</label>
            <input
              id="value"
              name="value"
              type="number"
              min={0}
              step={0.01}
              value={form.value}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label htmlFor="image_url">URL de Imagen</label>
            <input
              id="image_url"
              name="image_url"
              value={form.image_url}
              onChange={handleChange}
              placeholder="https://..."
            />
          </div>

          <div className="form-group form-group--checkbox">
            <label>
              <input
                type="checkbox"
                name="wishlist"
                checked={form.wishlist}
                onChange={handleChange}
              />
              En Wishlist
            </label>
          </div>
        </div>

        <div className="form-group form-group--full">
          <label htmlFor="notes">Notas</label>
          <textarea
            id="notes"
            name="notes"
            value={form.notes}
            onChange={handleChange}
            rows={3}
            placeholder="Notas adicionales..."
          />
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn--primary">
            {figure ? "Guardar Cambios" : "Agregar Figura"}
          </button>
          <button type="button" className="btn btn--secondary" onClick={onCancel}>
            Cancelar
          </button>
        </div>
      </form>
    </div>
  );
}
