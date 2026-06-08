import { useQuery } from '@tanstack/react-query';
import { fetchVehicles } from './client';

/** Polls the vehicles endpoint every 5s; keeps previous data on refetch/error. */
export function useVehicles() {
  return useQuery({
    queryKey: ['vehicles'],
    queryFn: fetchVehicles,
    refetchInterval: 5000,
  });
}
