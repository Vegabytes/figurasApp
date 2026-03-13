import type { Figure, CatalogFilters, PaginatedResponse, Stats } from "./types";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/api/figures";

export async function getFigures(): Promise<Figure[]> {
  const res = await fetch(API_URL);
  if (!res.ok) throw new Error("Error al obtener figuras");
  return res.json();
}

export async function getFigure(id: number): Promise<Figure> {
  const res = await fetch(`${API_URL}/${id}`);
  if (!res.ok) throw new Error("Error al obtener la figura");
  return res.json();
}

export async function createFigure(figure: Omit<Figure, "id">): Promise<Figure> {
  const res = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(figure),
  });
  if (!res.ok) throw new Error("Error al crear la figura");
  return res.json();
}

export async function updateFigure(id: number, figure: Partial<Figure>): Promise<Figure> {
  const res = await fetch(`${API_URL}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(figure),
  });
  if (!res.ok) throw new Error("Error al actualizar la figura");
  return res.json();
}

export async function deleteFigure(id: number): Promise<void> {
  const res = await fetch(`${API_URL}/${id}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error("Error al eliminar la figura");
}

// --- Catalog API ---

export async function getCatalog(filters: CatalogFilters = {}): Promise<PaginatedResponse> {
  const params = new URLSearchParams();
  if (filters.line) params.set("line", filters.line);
  if (filters.brand) params.set("brand", filters.brand);
  if (filters.search) params.set("search", filters.search);
  if (filters.page) params.set("page", String(filters.page));
  if (filters.per_page) params.set("per_page", String(filters.per_page));

  const query = params.toString();
  const url = `${API_URL}/catalog${query ? `?${query}` : ""}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Error al obtener el catálogo");
  return res.json();
}

export async function getCollection(): Promise<Figure[]> {
  const res = await fetch(`${API_URL}/collection`);
  if (!res.ok) throw new Error("Error al obtener la colección");
  return res.json();
}

export async function addToCollection(catalogId: number): Promise<Figure> {
  const res = await fetch(`${API_URL}/catalog/${catalogId}/add-to-collection`, {
    method: "POST",
  });
  if (!res.ok) throw new Error("Error al añadir a la colección");
  return res.json();
}

export async function getLines(): Promise<string[]> {
  const res = await fetch(`${API_URL}/lines`);
  if (!res.ok) throw new Error("Error al obtener líneas");
  return res.json();
}

export async function getBrands(): Promise<string[]> {
  const res = await fetch(`${API_URL}/brands`);
  if (!res.ok) throw new Error("Error al obtener marcas");
  return res.json();
}

export async function getStats(): Promise<Stats> {
  const res = await fetch(`${API_URL}/stats`);
  if (!res.ok) throw new Error("Error al obtener estadísticas");
  return res.json();
}
