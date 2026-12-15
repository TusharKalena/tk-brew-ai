import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { KnowledgeEntryInput } from "@/types/api";
import { useAppSettings } from "./use-app-settings";

/** Query keys start with the data source and API URL, so switching either refetches everything. */
function useScope() {
  const { settings, api } = useAppSettings();
  const scope = [
    settings.dataSource,
    settings.dataSource === "live" ? settings.apiBaseUrl : "demo",
  ] as const;
  return { api, scope };
}

export function useHealth() {
  const { api, scope } = useScope();
  return useQuery({
    queryKey: [...scope, "health"],
    queryFn: () => api.getHealth(),
    refetchInterval: 30_000,
    retry: false,
  });
}

export function useOverview() {
  const { api, scope } = useScope();
  return useQuery({ queryKey: [...scope, "overview"], queryFn: () => api.getOverview() });
}

export function useComparison() {
  const { api, scope } = useScope();
  return useQuery({ queryKey: [...scope, "comparison"], queryFn: () => api.getComparison() });
}

export function useEvaluationResults() {
  const { api, scope } = useScope();
  return useQuery({
    queryKey: [...scope, "evaluation"],
    queryFn: () => api.getEvaluationResults(),
  });
}

export function useOrderSearch(query: string) {
  const { api, scope } = useScope();
  return useQuery({
    queryKey: [...scope, "orders", "search", query],
    queryFn: () => api.searchOrders(query),
    placeholderData: keepPreviousData,
  });
}

export function useOrder(orderId: string | undefined) {
  const { api, scope } = useScope();
  return useQuery({
    queryKey: [...scope, "orders", "detail", orderId],
    queryFn: () => api.getOrder(orderId ?? ""),
    enabled: Boolean(orderId),
  });
}

export function useTickets() {
  const { api, scope } = useScope();
  return useQuery({ queryKey: [...scope, "tickets"], queryFn: () => api.getTickets() });
}

export function useSuggestedReply(ticketId: string | undefined) {
  const { api, scope } = useScope();
  return useQuery({
    queryKey: [...scope, "tickets", "suggest-reply", ticketId],
    queryFn: () => api.suggestReply(ticketId ?? ""),
    enabled: Boolean(ticketId),
    staleTime: Infinity,
  });
}

export function useKnowledgeBase() {
  const { api, scope } = useScope();
  return useQuery({ queryKey: [...scope, "knowledge"], queryFn: () => api.getKnowledgeBase() });
}

export function useKnowledgeMutations() {
  const { api, scope } = useScope();
  const queryClient = useQueryClient();
  const invalidate = () => queryClient.invalidateQueries({ queryKey: [...scope, "knowledge"] });

  const create = useMutation({
    mutationFn: (body: KnowledgeEntryInput) => api.createKnowledgeEntry(body),
    onSuccess: invalidate,
  });
  const update = useMutation({
    mutationFn: ({ id, body }: { id: string; body: Partial<KnowledgeEntryInput> }) =>
      api.updateKnowledgeEntry(id, body),
    onSuccess: invalidate,
  });
  const remove = useMutation({
    mutationFn: (id: string) => api.deleteKnowledgeEntry(id),
    onSuccess: invalidate,
  });
  return { create, update, remove };
}
