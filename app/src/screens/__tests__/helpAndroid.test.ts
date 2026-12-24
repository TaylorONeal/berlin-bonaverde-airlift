// The Android build keeps its own card tip; only the iPhone build drops other platforms.
jest.mock('react-native', () => ({ Platform: { OS: 'android', select: (o: Record<string, unknown>) => o.android ?? o.default } }));

import { HELP } from '../../content/help';

it('tells Android owners where to hold the card, without naming iPhone', () => {
  const text = JSON.stringify(HELP);
  expect(text).toMatch(/middle of the back of your phone/);
  expect(text).not.toMatch(/iPhone/);
});
