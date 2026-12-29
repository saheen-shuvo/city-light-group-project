import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  addLeadNote,
  deleteLead,
  getLead,
  getLeadAssignees,
  markLeadRead,
  searchLeads,
  updateLead,
  type LeadChanges,
  type LeadFilters,
} from "@/lib/admin-lead-service";

const listKey = ["admin-leads"];
const leadKey = (id: string) => ["admin-lead", id];

export function useLeads(filters: LeadFilters) {
  return useQuery({
    queryKey: [...listKey, filters],
    queryFn: () => searchLeads(filters),
    staleTime: 30 * 1000,
    placeholderData: keepPreviousData,
  });
}

export function useLead(id: string) {
  return useQuery({ queryKey: leadKey(id), queryFn: () => getLead(id) });
}

export function useLeadAssignees() {
  return useQuery({
    queryKey: ["admin-lead-assignees"],
    queryFn: getLeadAssignees,
    staleTime: 5 * 60 * 1000,
  });
}

function useRefreshLead(id: string) {
  const queryClient = useQueryClient();

  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: listKey }),
      queryClient.invalidateQueries({ queryKey: leadKey(id) }),
    ]);
}

export function useUpdateLead(id: string) {
  const refresh = useRefreshLead(id);

  return useMutation({
    mutationFn: (changes: LeadChanges) => updateLead(id, changes),
    onSuccess: refresh,
  });
}

export function useAddLeadNote(id: string) {
  const refresh = useRefreshLead(id);

  return useMutation({
    mutationFn: (body: string) => addLeadNote(id, body),
    onSuccess: refresh,
  });
}

export function useDeleteLead(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => deleteLead(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: listKey }),
  });
}

/** Also refreshes the unread count, which the overview query carries. */
export function useMarkLeadRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: markLeadRead,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: listKey }),
        queryClient.invalidateQueries({ queryKey: ["admin-chat-overview"] }),
      ]),
  });
}
