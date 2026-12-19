import type { DevicesResponse } from '@trading/contracts';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ApiClientError, apiRequest } from '@/core/api-client';
import { watchlistKey } from '@/hooks/useWatchlist';

export const devicesKey = ['devices'] as const;

/** This device, its linked devices and the shared watchlist count. */
export function useDevices() {
  return useQuery({ queryKey: devicesKey, queryFn: () => apiRequest('listDevices') });
}

/** Linked devices share one watchlist, so a link or unlink can change it. */
function useApplyDevices() {
  const queryClient = useQueryClient();
  return (data: DevicesResponse) => {
    queryClient.setQueryData(devicesKey, data);
    void queryClient.invalidateQueries({ queryKey: watchlistKey });
  };
}

export function isDeviceNotFound(err: unknown): boolean {
  return err instanceof ApiClientError && err.code === 'DEVICE_NOT_FOUND';
}

/** Links another device by its ID. Not optimistic: the server says whether it exists. */
export function useLinkDevice() {
  const apply = useApplyDevices();
  return useMutation({
    mutationFn: (deviceId: string) => apiRequest('linkDevice', { body: { deviceId } }),
    onSuccess: apply,
  });
}

/** Unlinks a device. Not optimistic: the row goes once the server confirms. */
export function useUnlinkDevice() {
  const apply = useApplyDevices();
  return useMutation({
    mutationFn: (deviceId: string) => apiRequest('unlinkDevice', { params: { deviceId } }),
    onSuccess: apply,
  });
}
