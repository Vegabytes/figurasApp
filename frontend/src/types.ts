export interface Figure {
  id?: number;
  name: string;
  brand: string;
  line: string;
  year: number;
  condition: string;
  value: number;
  wishlist: boolean;
  notes?: string;
  image_url?: string;
  is_catalog?: boolean;
  wave?: string;
}

export interface CatalogFilters {
  line?: string;
  brand?: string;
  search?: string;
  page?: number;
  per_page?: number;
}

export interface PaginatedResponse {
  items: Figure[];
  total: number;
  page: number;
  per_page: number;
  pages: number;
}

export interface Stats {
  total_catalog: number;
  total_collection: number;
  total_wishlist: number;
  total_value: number;
}
