import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  cleanUpChatData,
  deleteChatVisitor,
  getChatAnalytics,
  getChatOverview,
  searchChatVisitors,
  type ChatVisitorFilters,
} from "@/lib/admin-chat-service";

const overviewKey = ["admin-chat-overview"];
const visitorsKey = ["admin-chat-visitors"];

export function useChatOverview() {
  return useQuery({
    queryKey: overviewKey,
    queryFn: getChatOverview,
    staleTime: 30 * 1000,
  });
}

export function useChatVisitors(filters: ChatVisitorFilters) {
  return useQuery({
    queryKey: [...visitorsKey, filters],
    queryFn: () => searchChatVisitors(filters),
    staleTime: 30 * 1000,
    placeholderData: keepPreviousData,
  });
}

function useRefreshChatData() {
  const queryClient = useQueryClient();

  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: overviewKey }),
      queryClient.invalidateQueries({ queryKey: visitorsKey }),
    ]);
}

export function useDeleteChatVisitor() {
  const refresh = useRefreshChatData();

  return useMutation({ mutationFn: deleteChatVisitor, onSuccess: refresh });
}

export function useCleanUpChatData() {
  const refresh = useRefreshChatData();

  return useMutation({ mutationFn: cleanUpChatData, onSuccess: refresh });
}

export function useChatAnalytics(range: { from: string; to: string }) {
  return useQuery({
    queryKey: ["admin-chat-analytics", range],
    queryFn: () => getChatAnalytics(range),
    staleTime: 60 * 1000,
    placeholderData: keepPreviousData,
  });
}
