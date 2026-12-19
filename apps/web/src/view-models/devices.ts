import type { Device, DevicesResponse } from '@trading/contracts';
import { formatShortDate } from '@trading/shared-domain';

export type ProfileHeaderVM = {
  name: string;
  initial: string;
  /** "3 in watchlist". */
  watchlistText: string;
};

export const PROFILE_NAME = 'Trader';

export function toProfileHeaderVM(res: DevicesResponse): ProfileHeaderVM {
  return {
    name: PROFILE_NAME,
    initial: PROFILE_NAME.charAt(0),
    watchlistText: `${res.watchlistCount} in watchlist`,
  };
}

export type DeviceIdVM = {
  idText: string;
  /** Spelled out for screen readers: "7 F 3 K, 9 2 Q D". */
  ariaLabel: string;
};

export function toDeviceIdVM(deviceId: string): DeviceIdVM {
  return {
    idText: deviceId,
    ariaLabel: `Device ID ${deviceId
      .split('-')
      .map((p) => p.split('').join(' '))
      .join(', ')}`,
  };
}

export type LinkedDeviceVM = {
  id: string;
  name: string;
  /** "ID B41M-X8TE · Linked Dec 16". */
  subText: string;
  unlinkLabel: string;
};

export function toLinkedDeviceVM(d: Device): LinkedDeviceVM {
  return {
    id: d.deviceId,
    name: d.deviceName,
    subText: `ID ${d.deviceId} · Linked ${formatShortDate(d.createdAt)}`,
    unlinkLabel: `Unlink ${d.deviceName}`,
  };
}

export type LinkedDevicesVM = {
  rows: LinkedDeviceVM[];
  /** "2 devices", "1 device", or "" when none. */
  countText: string;
};

export function toLinkedDevicesVM(res: DevicesResponse): LinkedDevicesVM {
  const n = res.linked.length;
  return {
    rows: res.linked.map(toLinkedDeviceVM),
    countText: n === 0 ? '' : `${n} ${n === 1 ? 'device' : 'devices'}`,
  };
}

export type LinkDeviceError = 'empty' | 'not-found' | 'own-id';

/** Inline error under the link field (ProfileIdStates.dc.html). */
export function linkDeviceErrorText(error: LinkDeviceError, enteredId: string): string {
  switch (error) {
    case 'empty':
      return 'Enter a device ID to link it.';
    case 'own-id':
      return 'That’s this device’s ID. Enter the ID shown on your other device.';
    case 'not-found':
      return `No device found with ID ${enteredId.trim().toUpperCase()}. Check the ID on the other device and try again.`;
  }
}

export const PROFILE_COPY = {
  title: 'Profile',
  linkedTitle: 'Linked devices',
  loadingLabel: 'Loading devices',
  errorTitle: 'Couldn’t load your devices',
  errorDescription: 'Check your connection and try again.',
  emptyTitle: 'No other devices yet',
  emptyDescription: 'Link one below to sync your watchlist.',
  unlinkConfirm: 'Unlink device',
  unlinkCancel: 'Cancel',
  unlinkWarning: 'It will stop sharing your watchlist. You can link it again with its device ID.',
  linkSuccess: 'Linked. You now share one watchlist.',
  linkError: 'Couldn’t link the device.',
  unlinkError: 'Couldn’t unlink the device.',
} as const;

/** "Unlink iPad?" */
export function toUnlinkTitle(device: LinkedDeviceVM): string {
  return `Unlink ${device.name}?`;
}

/** "iPad unlinked". */
export function toUnlinkToastText(name: string): string {
  return `${name} unlinked`;
}
