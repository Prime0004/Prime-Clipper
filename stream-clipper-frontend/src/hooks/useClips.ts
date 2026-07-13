import { useMutation, useQuery } from '@tanstack/react-query';
import { api } from '../lib/axios';
import { toast } from 'sonner';

export function useClips() {
  const generateClipsMutation = useMutation({
    mutationFn: async (youtubeUrl: string) => {
      const response = await api.post('/clips/generate', { youtubeUrl });
      return response.data.data;
    },
    onError: (error: any) => {
      const message = error.response?.data?.error || 'Failed to generate clips';
      toast.error(message);
    },
  });

  return {
    generateClips: generateClipsMutation.mutateAsync,
    isGenerating: generateClipsMutation.isPending,
  };
}

export function useClipStatus(projectId: string | null) {
  return useQuery({
    queryKey: ['clipStatus', projectId],
    queryFn: async () => {
      if (!projectId) return null;
      const response = await api.get(`/clips/status/${projectId}`);
      return response.data.data;
    },
    enabled: !!projectId,
    refetchInterval: (query) => {
      // Poll every 3 seconds if status is not COMPLETED or FAILED
      const status = query.state.data?.status;
      if (status === 'COMPLETED' || status === 'FAILED') {
        return false;
      }
      return 3000; 
    },
  });
}

export function useUserStats(enabled: boolean = true) {
  return useQuery({
    queryKey: ['userStats'],
    queryFn: async () => {
      const { data } = await api.get('/clips/stats');
      return data.data;
    },
    enabled
  });
}
