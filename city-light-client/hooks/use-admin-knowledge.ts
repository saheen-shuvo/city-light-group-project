import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  deleteKnowledgeEntry,
  getKnowledgeEntries,
  importWebsiteFaq,
  saveKnowledgeEntry,
  setKnowledgePublished,
  type KnowledgeFilters,
} from "@/lib/admin-knowledge-service";

const knowledgeKey = ["admin-knowledge"];

export function useKnowledgeEntries(filters: KnowledgeFilters) {
  return useQuery({
    queryKey: [...knowledgeKey, filters],
    queryFn: () => getKnowledgeEntries(filters),
    staleTime: 30 * 1000,
    placeholderData: keepPreviousData,
  });
}

function useKnowledgeMutation<TInput, TResult>(
  mutationFn: (input: TInput) => Promise<TResult>,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: knowledgeKey }),
  });
}

export const useSaveKnowledge = () => useKnowledgeMutation(saveKnowledgeEntry);
export const usePublishKnowledge = () =>
  useKnowledgeMutation(setKnowledgePublished);
export const useDeleteKnowledge = () =>
  useKnowledgeMutation(deleteKnowledgeEntry);
export const useImportWebsiteFaq = () =>
  useKnowledgeMutation<void, Awaited<ReturnType<typeof importWebsiteFaq>>>(
    importWebsiteFaq,
  );
