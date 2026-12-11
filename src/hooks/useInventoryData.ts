import { useQuery } from "@tanstack/react-query";
import {
  getComponents,
  getLowStockComponents,
  getMovementsByComponent,
  getMovementsByProject,
  getPurchases,
  getStores,
} from "../api/inventoryApi";
import { QUERY_KEYS } from "../constants/queryKeys";

export const useComponentsData = () =>
  useQuery({
    queryKey: QUERY_KEYS.inventoryComponents,
    queryFn: getComponents,
  });

export const useLowStockComponents = () =>
  useQuery({
    queryKey: QUERY_KEYS.inventoryLowStock,
    queryFn: getLowStockComponents,
  });

export const usePurchasesData = () =>
  useQuery({
    queryKey: QUERY_KEYS.inventoryPurchases,
    queryFn: getPurchases,
  });

export const useStoresData = () =>
  useQuery({
    queryKey: QUERY_KEYS.inventoryStores,
    queryFn: getStores,
  });

export const useComponentMovements = (componentId: number) =>
  useQuery({
    queryKey: [...QUERY_KEYS.inventoryMovements, "component", componentId],
    queryFn: () => getMovementsByComponent(componentId),
    enabled: componentId > 0,
  });

export const useProjectMovements = (projectName: string) =>
  useQuery({
    queryKey: [...QUERY_KEYS.inventoryMovements, "project", projectName],
    queryFn: () => getMovementsByProject(projectName),
    enabled: projectName.trim().length > 0,
  });
