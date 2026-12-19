import { toConnectionState, toLastUpdatedText } from './connection';

describe('toConnectionState', () => {
  it('is offline when the device is offline, whatever the socket says', () => {
    expect(toConnectionState({ online: false, socket: 'open', upstreamConnected: true })).toBe(
      'offline',
    );
  });
  it('is live when the socket is open and the upstream feed is connected', () => {
    expect(toConnectionState({ online: true, socket: 'open', upstreamConnected: true })).toBe(
      'live',
    );
  });
  it('is connecting when the upstream feed is down', () => {
    expect(toConnectionState({ online: true, socket: 'open', upstreamConnected: false })).toBe(
      'connecting',
    );
  });
  it.each(['idle', 'connecting', 'closed'] as const)(
    'is connecting when the socket is %s',
    (socket) => {
      expect(toConnectionState({ online: true, socket, upstreamConnected: true })).toBe(
        'connecting',
      );
    },
  );
});

describe('toLastUpdatedText', () => {
  it('formats the newest price time in market time', () => {
    // 2026-12-17 15:42 ET = 20:42 UTC
    expect(toLastUpdatedText(Date.UTC(2026, 11, 17, 20, 42))).toBe('3:42 PM ET');
  });
  it('is undefined before any price arrives', () => {
    expect(toLastUpdatedText(null)).toBeUndefined();
  });
});
