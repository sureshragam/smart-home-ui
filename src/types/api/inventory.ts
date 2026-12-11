export interface ComponentResponse {
  id: number;
  name: string;
  category: string;
  sku: string | null;
  manufacturer: string | null;
  description: string | null;
  stockUnit: string;
  minimumStock: number;
  currentStock: number;
  lowStock: boolean;
  active: boolean;
}

export interface AddComponentRequest {
  name: string;
  category: string;
  sku?: string;
  manufacturer?: string;
  description?: string;
  stockUnit: string;
  minimumStock: number;
}

export interface UpdateComponentRequest extends AddComponentRequest {
  active?: boolean;
}

export interface PurchaseItemRequest {
  componentId: number;
  quantity: number;
  purchaseUnit: string;
  conversionFactor: number;
  unitPrice: number;
  notes?: string;
}

export interface CreatePurchaseRequest {
  purchaseDate: string;
  vendor?: string;
  orderReference?: string;
  notes?: string;
  items: PurchaseItemRequest[];
}

export type PurchaseStatus = "DRAFT" | "COMPLETED" | "CANCELLED";

export interface PurchaseItemResponse {
  id: number;
  componentId: number;
  componentName: string;
  quantity: number;
  purchaseUnit: string;
  conversionFactor: number;
  stockQuantity: number;
  unitPrice: number;
  lineTotal: number;
  notes: string | null;
}

export interface PurchaseResponse {
  id: number;
  purchaseDate: string;
  vendor: string | null;
  orderReference: string | null;
  notes: string | null;
  status: PurchaseStatus;
  completedAt: string | null;
  cancelledAt: string | null;
  cancellationReason: string | null;
  totalAmount: number;
  items: PurchaseItemResponse[];
}

export interface RecordStockUsageRequest {
  componentId: number;
  quantity: number;
  purpose: string;
  projectName?: string;
  notes?: string;
}

export type StockMovementType = "PURCHASE" | "USAGE" | "ADJUSTMENT" | "REVERSAL";

export interface StockMovementResponse {
  id: number;
  componentId: number;
  componentName: string;
  purchaseItemId: number | null;
  movementType: StockMovementType;
  quantityChange: number;
  purpose: string | null;
  projectName: string | null;
  notes: string | null;
  movementDate: string;
  reversalOfId: number | null;
}
