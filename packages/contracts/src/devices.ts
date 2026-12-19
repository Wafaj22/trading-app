import { z } from 'zod';
import { EpochMs } from './common';

export const DeviceId = z.string().regex(/^[A-Z0-9]{4}-[A-Z0-9]{4}$/);
export type DeviceId = z.infer<typeof DeviceId>;

export const Platform = z.enum(['ios', 'android', 'web']);
export type Platform = z.infer<typeof Platform>;

export const Device = z.object({
  deviceId: DeviceId,
  deviceName: z.string(),
  platform: Platform,
  createdAt: EpochMs,
});
export type Device = z.infer<typeof Device>;

export const DevicesResponse = z.object({
  thisDevice: Device,
  linked: z.array(Device),
  watchlistCount: z.number().int().nonnegative(),
});
export type DevicesResponse = z.infer<typeof DevicesResponse>;

export const RegisterDeviceRequest = z.object({ deviceName: z.string(), platform: Platform });
export type RegisterDeviceRequest = z.infer<typeof RegisterDeviceRequest>;
export const RegisterDeviceResponse = z.object({ deviceId: DeviceId });
export type RegisterDeviceResponse = z.infer<typeof RegisterDeviceResponse>;

export const LinkDeviceRequest = z.object({ deviceId: DeviceId });
export type LinkDeviceRequest = z.infer<typeof LinkDeviceRequest>;
