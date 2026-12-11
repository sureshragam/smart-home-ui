import api from "./api";
import type {
  AddComponentRequest,
  ComponentResponse,
  CreatePurchaseRequest,
  PurchaseResponse,
  RecordStockUsageRequest,
  StockMovementResponse,
  UpdateComponentRequest,
} from "../types/api/inventory";

// Components
export const getComponents = async (): Promise<ComponentResponse[]> => {
  const { data } = await api.get<ComponentResponse[]>("/inventory/components");
  return data;
};

export const getLowStockComponents = async (): Promise<ComponentResponse[]> => {
  const { data } = await api.get<ComponentResponse[]>("/inventory/components/low-stock");
  return data;
};

export const getComponent = async (id: number): Promise<ComponentResponse> => {
  const { data } = await api.get<ComponentResponse>(`/inventory/components/${id}`);
  return data;
};

export const addComponent = async (
  request: AddComponentRequest,
): Promise<ComponentResponse> => {
  const { data } = await api.post<ComponentResponse>("/inventory/components", request);
  return data;
};

export const updateComponent = async (
  id: number,
  request: UpdateComponentRequest,
): Promise<ComponentResponse> => {
  const { data } = await api.put<ComponentResponse>(
    `/inventory/components/${id}`,
    request,
  );
  return data;
};

// Purchases
export const getPurchases = async (): Promise<PurchaseResponse[]> => {
  const { data } = await api.get<PurchaseResponse[]>("/inventory/purchases");
  return data;
};

export const getStores = async (): Promise<string[]> => {
  const { data } = await api.get<string[]>("/inventory/purchases/stores");
  return data;
};

export const getPurchase = async (id: number): Promise<PurchaseResponse> => {
  const { data } = await api.get<PurchaseResponse>(`/inventory/purchases/${id}`);
  return data;
};

export const createPurchase = async (
  request: CreatePurchaseRequest,
): Promise<PurchaseResponse> => {
  const { data } = await api.post<PurchaseResponse>(
    "/inventory/purchases",
    request,
  );
  return data;
};

export const completePurchase = async (id: number): Promise<PurchaseResponse> => {
  const { data } = await api.post<PurchaseResponse>(
    `/inventory/purchases/${id}/complete`,
  );
  return data;
};

// Stock movements
export const recordStockUsage = async (
  request: RecordStockUsageRequest,
): Promise<StockMovementResponse> => {
  const { data } = await api.post<StockMovementResponse>(
    "/inventory/usage",
    request,
  );
  return data;
};

export const getMovementsByComponent = async (
  componentId: number,
): Promise<StockMovementResponse[]> => {
  const { data } = await api.get<StockMovementResponse[]>(
    `/inventory/movements/${componentId}`,
  );
  return data;
};

export const getMovementsByProject = async (
  projectName: string,
): Promise<StockMovementResponse[]> => {
  const { data } = await api.get<StockMovementResponse[]>(
    `/inventory/movements/project/${encodeURIComponent(projectName)}`,
  );
  return data;
};
