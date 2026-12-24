import { CARD_ERROR_TEXT } from '../types';

jest.mock('react-native-nfc-manager', () => ({
  __esModule: true,
  default: {
    isSupported: jest.fn(),
    isEnabled: jest.fn(),
    start: jest.fn(),
    requestTechnology: jest.fn(),
    cancelTechnologyRequest: jest.fn(),
    invalidateSessionWithErrorIOS: jest.fn(),
  },
  NfcTech: { MifareIOS: 'mifare', MifareUltralight: 'MifareUltralight' },
}));

import NfcManager from 'react-native-nfc-manager';
import { nfcManagerAdapter } from '../nfcManagerAdapter';

const mockNfc = NfcManager as unknown as Record<string, jest.Mock>;

beforeEach(() => {
  jest.clearAllMocks();
  mockNfc.invalidateSessionWithErrorIOS.mockResolvedValue(undefined);
  mockNfc.start.mockResolvedValue(undefined);
  mockNfc.isEnabled.mockResolvedValue(true);
  mockNfc.requestTechnology.mockResolvedValue('mifare');
  mockNfc.cancelTechnologyRequest.mockResolvedValue(undefined);
});

it('says the device has no NFC, without opening a scan, on an iPad', async () => {
  mockNfc.isSupported.mockResolvedValue(false);
  const work = jest.fn();
  await expect(nfcManagerAdapter.withCard('Hold a card', work)).rejects.toMatchObject({ code: 'no-nfc' });
  expect(mockNfc.isSupported).toHaveBeenCalled();
  expect(mockNfc.requestTechnology).not.toHaveBeenCalled();
  expect(work).not.toHaveBeenCalled();
  expect(CARD_ERROR_TEXT['no-nfc']).toMatch(/needs a phone with NFC/);
});

it('opens a scan and runs the work on a phone with NFC', async () => {
  mockNfc.isSupported.mockResolvedValue(true);
  const work = jest.fn().mockResolvedValue('written');
  await expect(nfcManagerAdapter.withCard('Hold a card', work)).resolves.toBe('written');
  expect(mockNfc.requestTechnology).toHaveBeenCalledTimes(1);
});
