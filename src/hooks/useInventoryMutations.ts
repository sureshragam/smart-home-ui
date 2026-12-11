import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  addComponent,
  completePurchase,
  createPurchase,
  recordStockUsage,
  updateComponent,
} from "../api/inventoryApi";
import { QUERY_KEYS } from "../constants/queryKeys";
import type {
  AddComponentRequest,
  CreatePurchaseRequest,
  RecordStockUsageRequest,
  UpdateComponentRequest,
} from "../types/api/inventory";

export const useInventoryMutations = () => {
  const queryClient = useQueryClient();

  const refreshInventory = () => {
    void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.inventory });
  };

  const addComponentMutation = useMutation({
    mutationFn: (request: AddComponentRequest) => addComponent(request),
    onSuccess: refreshInventory,
  });

  const updateComponentMutation = useMutation({
    mutationFn: ({
      id,
      request,
    }: {
      id: number;
      request: UpdateComponentRequest;
    }) => updateComponent(id, request),
    onSuccess: refreshInventory,
  });

  const createPurchaseMutation = useMutation({
    mutationFn: (request: CreatePurchaseRequest) => createPurchase(request),
    onSuccess: refreshInventory,
  });

  const completePurchaseMutation = useMutation({
    mutationFn: (id: number) => completePurchase(id),
    onSuccess: refreshInventory,
  });

  const recordUsageMutation = useMutation({
    mutationFn: (request: RecordStockUsageRequest) => recordStockUsage(request),
    onSuccess: refreshInventory,
  });

  return {
    addComponentMutation,
    updateComponentMutation,
    createPurchaseMutation,
    completePurchaseMutation,
    recordUsageMutation,
  };
};
