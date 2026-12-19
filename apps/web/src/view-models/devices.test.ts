import {
  linkDeviceErrorText,
  PROFILE_COPY,
  toDeviceIdVM,
  toLinkedDevicesVM,
  toProfileHeaderVM,
  toUnlinkToastText,
} from './devices';
import { iPad } from './fixtures.test-utils';

const thisDevice = { ...iPad, deviceId: '7F3K-92QD', deviceName: 'iPhone' };

describe('device view models', () => {
  it('toast texts', () => {
    expect(PROFILE_COPY.linkSuccess).toBe('Linked. You now share one watchlist.');
    expect(toUnlinkToastText('iPad')).toBe('iPad unlinked');
  });

  it('toProfileHeaderVM', () => {
    expect(toProfileHeaderVM({ thisDevice, linked: [], watchlistCount: 3 })).toEqual({
      name: 'Trader',
      initial: 'T',
      watchlistText: '3 in watchlist',
    });
  });
  it('toDeviceIdVM', () => {
    expect(toDeviceIdVM('7F3K-92QD')).toEqual({
      idText: '7F3K-92QD',
      ariaLabel: 'Device ID 7 F 3 K, 9 2 Q D',
    });
  });
  it('toLinkedDevicesVM', () => {
    const vm = toLinkedDevicesVM({ thisDevice, linked: [iPad], watchlistCount: 0 });
    expect(vm.rows[0]).toEqual({
      id: 'B41M-X8TE',
      name: 'iPad',
      subText: 'ID B41M-X8TE · Linked Dec 16',
      unlinkLabel: 'Unlink iPad',
    });
    expect(vm.countText).toBe('1 device');
    expect(toLinkedDevicesVM({ thisDevice, linked: [], watchlistCount: 0 }).countText).toBe('');
  });
  it('linkDeviceErrorText', () => {
    expect(linkDeviceErrorText('not-found', ' z9z9-0000')).toBe(
      'No device found with ID Z9Z9-0000. Check the ID on the other device and try again.',
    );
    expect(linkDeviceErrorText('empty', '')).toBe('Enter a device ID to link it.');
  });
});
