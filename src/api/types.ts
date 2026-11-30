/** Response contract = Data mapping table + sample JSON (+ cost, Q-10; no location_id, Q-02). */
export interface Tax {
  id: string;
  name: string;
  type: 'percentage' | 'flat';
  /** Percentage taxes are fractions: 0.06 == 6% (Q-03) */
  amount: number;
}

export interface Price {
  id: string;
  price_level_id: number;
  price_level: string;
  price: number;
}

export interface Product {
  id: string;
  item_code: string;
  description: string;
  extended_description: string | null;
  package_size: string | null;
  size: string | null;
  manufacturer: string | null;
  department: string | null;
  category: string | null;
  taxes: Tax[];
  prices: Price[];
  cost: number;
  quantity_on_hand: number;
  quantity_available: number;
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface InventoryResponse {
  count: number;
  products: Product[];
}

export interface ApiError {
  error: { code: string; message: string };
}
