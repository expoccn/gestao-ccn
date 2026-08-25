import { useQuery } from '@tanstack/react-query';
import { fetchCcnSnapshot } from '@/services/ccn';

export function useCcnData() {
  return useQuery({
    queryKey: ['ccn-snapshot'],
    queryFn: fetchCcnSnapshot,
    staleTime: 5 * 60_000,
    retry: 1,
  });
}
