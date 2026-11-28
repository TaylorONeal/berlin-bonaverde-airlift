import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { DEFAULT_PREFS } from '../../state/store';
import { DrinkSheet } from '../DrinkSheet';
import { summaryLine, summaryParts, templateFor } from '../cardFor';

const metrics = { frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 47, left: 0, right: 0, bottom: 34 } };

async function open(prefs = DEFAULT_PREFS) {
  const onChange = jest.fn();
  await render(
    <SafeAreaProvider initialMetrics={metrics}>
      <DrinkSheet visible prefs={prefs} onChange={onChange} onClose={() => {}} />
    </SafeAreaProvider>,
  );
  return onChange;
}

async function openWithClose(prefs = DEFAULT_PREFS) {
  const onChange = jest.fn();
  const onClose = jest.fn();
  await render(
    <SafeAreaProvider initialMetrics={metrics}>
      <DrinkSheet visible prefs={prefs} onChange={onChange} onClose={onClose} />
    </SafeAreaProvider>,
  );
  return { onChange, onClose };
}

it('asks what goes in the machine first, with four modes', async () => {
  await open();
  expect(screen.getByText('What are we making?')).toBeTruthy();
  for (const label of [
    'Roast, grind and brew: Green beans to Coffee',
    'Roast only: Green beans to Roasted beans',
    'Grind and brew: Roasted beans to Coffee',
    'Brew only: Ground coffee to Coffee',
  ]) expect(screen.getByLabelText(label)).toBeTruthy();
  expect(screen.getByLabelText('Roast, grind and brew: Green beans to Coffee').props.accessibilityState.selected).toBe(true);
  expect(screen.queryByText('Full Pot')).toBeNull();
});

it('shows only the chosen mode, owner roasts at the bottom of Roast only', async () => {
  const onChange = await open();
  await fireEvent.press(screen.getByLabelText('Roast only: Green beans to Roasted beans'));
  expect(screen.getByText('From the owner community')).toBeTruthy();
  expect(screen.getByLabelText('Light Roast, 50 g, gentle')).toBeTruthy();
  expect(screen.queryByText('Full Pot')).toBeNull();
  await fireEvent.press(screen.getByLabelText('The Wave, 50 g, medium to dark'));
  expect(onChange).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByLabelText('Use this card'));
  expect(onChange).toHaveBeenCalledWith({ itemId: 'special-wave', pauseMinutes: null, grindSeconds: null });
});

it('goes back to the modes with the back arrow', async () => {
  await open();
  await fireEvent.press(screen.getByLabelText('Brew only: Ground coffee to Coffee'));
  expect(screen.getByLabelText('Hot Brew, Ground coffee, full heat')).toBeTruthy();
  await fireEvent.press(screen.getByLabelText('Back'));
  expect(screen.getByText('What are we making?')).toBeTruthy();
});

it('puts Grind Only inside Grind and brew', async () => {
  const onChange = await open();
  await fireEvent.press(screen.getByLabelText('Grind and brew: Roasted beans to Coffee'));
  await fireEvent.press(screen.getByLabelText('Grind Only, Whole beans to ground'));
  await fireEvent.press(screen.getByLabelText('Use this card'));
  expect(onChange).toHaveBeenCalledWith({ itemId: 'grind', pauseMinutes: null, grindSeconds: null });
});

it('picking Big Pot sets a 75 second grind', async () => {
  const { onChange, onClose } = await openWithClose();
  await fireEvent.press(screen.getByLabelText('Roast, grind and brew: Green beans to Coffee'));
  expect(screen.getByLabelText('Full Pot, 80 g green beans, 900 ml').props.accessibilityState.selected).toBe(true);
  await fireEvent.press(screen.getByLabelText('Big Pot, 90 g green beans, 1 L, grinds 75 s'));
  await fireEvent.press(screen.getByLabelText('Use this card'));
  expect(onChange).toHaveBeenCalledWith({ itemId: 'rgb-big', pauseMinutes: null, grindSeconds: 75 });
  expect(onClose).toHaveBeenCalled();
});

it('has no Overnight row: Start later on Full Pot writes the old Overnight card', async () => {
  const onChange = await open();
  await fireEvent.press(screen.getByLabelText('Roast, grind and brew: Green beans to Coffee'));
  expect(screen.queryByText('Overnight')).toBeNull();
  expect(screen.queryByText('Brew after roasting')).toBeNull();
  await fireEvent(screen.getByLabelText('Start later'), 'valueChange', true);
  expect(screen.getByText('Brew after roasting')).toBeTruthy();
  await fireEvent.press(screen.getByLabelText('Use this card'));
  const pick = onChange.mock.calls[0][0];
  expect(pick).toEqual({ itemId: 'rgb-overnight', pauseMinutes: null, grindSeconds: null });
  const before = templateFor({ ...DEFAULT_PREFS, itemId: 'rgb-overnight', pauseMinutes: 600 });
  const after = templateFor({ ...DEFAULT_PREFS, ...pick });
  expect(Array.from(after.image)).toEqual(Array.from(before.image));
});

it('Start later on Half Pot waits 10 hours on the Half Pot card', async () => {
  const onChange = await open();
  await fireEvent.press(screen.getByLabelText('Roast, grind and brew: Green beans to Coffee'));
  await fireEvent.press(screen.getByLabelText('Half Pot, 50 g green beans, 600 ml'));
  await fireEvent(screen.getByLabelText('Start later'), 'valueChange', true);
  await fireEvent.press(screen.getByLabelText('Use this card'));
  expect(onChange).toHaveBeenCalledWith({ itemId: 'rgb-half', pauseMinutes: 600, grindSeconds: null });
});

it('shows a saved Overnight card as Full Pot with Start later on', async () => {
  await open({ ...DEFAULT_PREFS, itemId: 'rgb-overnight', pauseMinutes: 600 });
  await fireEvent.press(screen.getByLabelText('Roast, grind and brew: Green beans to Coffee'));
  expect(screen.getByLabelText('Full Pot, 80 g green beans, 900 ml').props.accessibilityState.selected).toBe(true);
  expect(screen.getByLabelText('Start later').props.value).toBe(true);
});

it('offers a grind time for drinks that grind, showing the card default', async () => {
  const onChange = await open();
  await fireEvent.press(screen.getByLabelText('Roast, grind and brew: Green beans to Coffee'));
  expect(screen.getByText('Grind time')).toBeTruthy();
  expect(screen.getByLabelText('Grind 60 seconds').props.accessibilityState.selected).toBe(true);
  await fireEvent.press(screen.getByLabelText('Grind 75 seconds'));
  await fireEvent.press(screen.getByLabelText('Use this card'));
  expect(onChange).toHaveBeenCalledWith({ itemId: 'rgb-full', pauseMinutes: null, grindSeconds: 75 });
});

it('hides the grind time for roast-only drinks', async () => {
  await open({ ...DEFAULT_PREFS, itemId: 'special-wave' });
  await fireEvent.press(screen.getByLabelText('Roast only: Green beans to Roasted beans'));
  expect(screen.queryByText('Grind time')).toBeNull();
});

it('keeps the old card when you leave a mode without picking', async () => {
  const onChange = await open();
  await fireEvent.press(screen.getByLabelText('Brew only: Ground coffee to Coffee'));
  expect(screen.getByLabelText('Use this card').props.accessibilityState.disabled).toBe(true);
  await fireEvent.press(screen.getByLabelText('Use this card'));
  expect(onChange).not.toHaveBeenCalled();
});

it('names the mode on home where two cards share a name', () => {
  const gb = templateFor({ ...DEFAULT_PREFS, itemId: 'gb-full' });
  expect(summaryLine({ ...DEFAULT_PREFS, itemId: 'gb-full' }, gb.item)).toBe('Full Pot. From roasted beans. Reusable.');
  const night = templateFor({ ...DEFAULT_PREFS, itemId: 'rgb-overnight' });
  expect(summaryParts({ ...DEFAULT_PREFS, itemId: 'rgb-overnight' }, night.item)).toEqual({ title: 'Full Pot', detail: 'Brews 10 h after roasting. Reusable.' });
});

it('writes the chosen grind time into the card', () => {
  const big = templateFor({ ...DEFAULT_PREFS, itemId: 'rgb-big', grindSeconds: 75 });
  expect(big.image[40]).toBe(0x40);
  expect(summaryLine({ ...DEFAULT_PREFS, itemId: 'rgb-big', grindSeconds: 75 }, big.item)).toBe('Big Pot. Reusable.');
  const full = templateFor({ ...DEFAULT_PREFS, grindSeconds: 45 });
  expect(full.image[40]).toBe(0x23);
  expect(summaryLine({ ...DEFAULT_PREFS, grindSeconds: 45 }, full.item)).toBe('Full Pot. Grinds 45 s. Reusable.');
  const wave = templateFor({ ...DEFAULT_PREFS, itemId: 'special-wave', grindSeconds: 75 });
  expect(wave.image[40]).toBe(0x23); // roast only: left as the card has it
});

it('splits the summary into the drink name and its details for the home panel', () => {
  const full = templateFor({ ...DEFAULT_PREFS, grindSeconds: 45 });
  expect(summaryParts({ ...DEFAULT_PREFS, grindSeconds: 45 }, full.item)).toEqual({ title: 'Full Pot', detail: 'Grinds 45 s. Reusable.' });
});

it('describes every card on the menu in plain words', () => {
  const { MENU } = require('../../protocol');
  const { CARD_ABOUT } = require('../../content/cards');
  for (const m of MENU) expect(CARD_ABOUT[m.id]).toBeTruthy();
  expect(Object.keys(CARD_ABOUT).sort()).toEqual(MENU.map((m: { id: string }) => m.id).sort());
});
