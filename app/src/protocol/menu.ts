import { GrindSeconds } from './grind';
import { Mode, PROFILES, Profile, profileByKey } from './profiles';

/**
 * What people actually pick. Each item points at one community template.
 * Copy here shows up in the app, so keep it short, plain and friendly.
 */
export interface MenuItem {
  id: string;
  mode: Mode;
  title: string;
  /** One short line under the title. */
  detail: string;
  profileKey: string;
  /** Picking this item also sets the pause after roasting. */
  autoPauseMinutes?: number;
  /** Picking this item also sets the grind time. */
  autoGrindSeconds?: GrindSeconds;
  /** A named community roast, shown at the bottom of Roast only. */
  special?: true;
}

export const MENU: readonly MenuItem[] = [
  // Green beans in, coffee out
  { id: 'rgb-full', mode: 'roast-grind-brew', title: 'Full Pot', detail: '80 g green beans, 900 ml', profileKey: 'tavares80' },
  { id: 'rgb-half', mode: 'roast-grind-brew', title: 'Half Pot', detail: '50 g green beans, 600 ml', profileKey: 'tavares50' },
  { id: 'rgb-big', mode: 'roast-grind-brew', title: 'Big Pot', detail: '90 g green beans, 1 L, grinds 75 s', profileKey: 'tavares80', autoGrindSeconds: 75 },
  { id: 'rgb-overnight', mode: 'roast-grind-brew', title: 'Overnight', detail: 'Roast tonight, brew in 10 hours', profileKey: 'tavaresnight', autoPauseMinutes: 600 },
  // Roast only
  { id: 'roast-light', mode: 'roast', title: 'Light Roast', detail: '50 g, gentle', profileKey: 'uni-light' },
  { id: 'roast-medium', mode: 'roast', title: 'Medium Roast', detail: '50 g, the all-rounder', profileKey: 'uni-medium' },
  { id: 'roast-dark', mode: 'roast', title: 'Dark Roast', detail: '50 g, longest roast', profileKey: 'uni-dark' },
  { id: 'roast-batch', mode: 'roast', title: 'Big Batch', detail: '80 g, beans for the week', profileKey: 'uni-80' },
  // Special roasts: the named community roast cards, between medium and dark
  { id: 'special-wave', mode: 'roast', title: 'The Wave', detail: '50 g, medium to dark', profileKey: 'roast-wave', special: true },
  { id: 'special-postcard', mode: 'roast', title: 'Postcard', detail: '50 g, medium to dark', profileKey: 'roast-postcard', special: true },
  { id: 'special-monpaka', mode: 'roast', title: 'Monpaka', detail: '80 g, medium to dark', profileKey: 'roast-monpaka', special: true },
  { id: 'special-flashpump', mode: 'roast', title: 'Flash Pump', detail: '80 g, long and dark', profileKey: 'roast-flashpump', special: true },
  { id: 'special-ojo', mode: 'roast', title: 'Ojo de Agua', detail: '80 g, long and dark', profileKey: 'roast-ojo', special: true },
  // Already roasted beans
  { id: 'gb-full', mode: 'grind-brew', title: 'Full Pot', detail: 'Roasted beans, 80 g', profileKey: 'gb-80' },
  { id: 'gb-half', mode: 'grind-brew', title: 'Half Pot', detail: 'Roasted beans, 20 to 50 g', profileKey: 'gb-small' },
  { id: 'grind', mode: 'grind', title: 'Grind Only', detail: 'Whole beans to ground', profileKey: 'grindonly' },
  { id: 'brew-hot', mode: 'brew', title: 'Hot Brew', detail: 'Ground coffee, full heat', profileKey: 'brew90' },
  { id: 'brew-gentle', mode: 'brew', title: 'Gentle Brew', detail: 'Ground coffee, lower heat', profileKey: 'brew70' },
  // Care cards
  { id: 'care-descale', mode: 'maintenance', title: 'Descale', detail: 'Clears scale from the brewer', profileKey: 'descale' },
  { id: 'care-grinder', mode: 'maintenance', title: 'Clean Grinder', detail: 'Use with cleaning beans', profileKey: 'clean-grinder' },
  { id: 'care-rinse', mode: 'maintenance', title: 'Rinse', detail: 'Hot water through the brewer, no coffee', profileKey: 'brew90' },
  { id: 'care-filter', mode: 'maintenance', title: 'Reset Air Filter', detail: 'After you fit a new filter', profileKey: 'reset-filter' },
];

/**
 * The card picker's first question: what goes in, and what comes out.
 * Each mode lists the menu items it shows on the second step, in order.
 * Overnight is not a row: it is Full Pot with "Start later" on (see startLater below).
 */
export interface PickerMode {
  key: 'roast-grind-brew' | 'roast' | 'grind-brew' | 'brew';
  title: string;
  input: string;
  output: string;
  itemIds: readonly string[];
  /** Shown under a small heading after the main rows. */
  extra?: { label: string; itemIds: readonly string[] };
}

export const PICKER_MODES: readonly PickerMode[] = [
  { key: 'roast-grind-brew', title: 'Roast, grind and brew', input: 'Green beans', output: 'Coffee', itemIds: ['rgb-full', 'rgb-half', 'rgb-big'] },
  { key: 'roast', title: 'Roast only', input: 'Green beans', output: 'Roasted beans', itemIds: ['roast-light', 'roast-medium', 'roast-dark', 'roast-batch'], extra: { label: 'From the owner community', itemIds: ['special-wave', 'special-postcard', 'special-monpaka', 'special-flashpump', 'special-ojo'] } },
  { key: 'grind-brew', title: 'Grind and brew', input: 'Roasted beans', output: 'Coffee', itemIds: ['gb-full', 'gb-half', 'grind'] },
  { key: 'brew', title: 'Brew only', input: 'Ground coffee', output: 'Coffee', itemIds: ['brew-hot', 'brew-gentle'] },
];

/** The picker mode a menu item lives under. Grind Only sits inside Grind and brew. */
export function pickerModeFor(itemId: string): PickerMode | undefined {
  return PICKER_MODES.find((m) => m.itemIds.includes(itemId) || m.extra?.itemIds.includes(itemId) || (m.key === 'roast-grind-brew' && itemId === OVERNIGHT_ID));
}

/**
 * Overnight is Full Pot with a 10 hour wait. It keeps its own community card
 * (Tavares Night) so the bytes written are exactly what that card has always been.
 * Only Roast, grind and brew cards can wait: the machine honours the pause for that command alone.
 */
export const OVERNIGHT_ID = 'rgb-overnight';
export const OVERNIGHT_BASE_ID = 'rgb-full';
export const START_LATER_DEFAULT_MINUTES = 600;

/** The row shown as picked: Overnight shows as Full Pot. */
export function baseItemId(itemId: string): string {
  return itemId === OVERNIGHT_ID ? OVERNIGHT_BASE_ID : itemId;
}

export interface Pick { itemId: string; pauseMinutes: number | null; grindSeconds: GrindSeconds | null }

/** Is this pick set to wait before brewing? */
export function startsLater(p: Pick): boolean {
  if (p.itemId === OVERNIGHT_ID) return true;
  return menuItem(p.itemId).mode === 'roast-grind-brew' && p.pauseMinutes != null && p.pauseMinutes > 0;
}

/** Turn Start later on or off. Full Pot switches to the Overnight card so its bytes stay the community's. */
export function withStartLater(p: Pick, on: boolean): Pick {
  const base = baseItemId(p.itemId);
  if (menuItem(base).mode !== 'roast-grind-brew') return p;
  if (on) {
    if (base === OVERNIGHT_BASE_ID) return { itemId: OVERNIGHT_ID, pauseMinutes: null, grindSeconds: p.grindSeconds };
    return { ...p, itemId: base, pauseMinutes: START_LATER_DEFAULT_MINUTES };
  }
  return { ...p, itemId: base, pauseMinutes: null };
}

/** Pick a row. Keeps Start later as it was when the new row can wait too. */
export function withItem(p: Pick, itemId: string): Pick {
  const m = menuItem(itemId);
  const next: Pick = { itemId, pauseMinutes: m.autoPauseMinutes ?? null, grindSeconds: m.autoGrindSeconds ?? null };
  return m.mode === 'roast-grind-brew' && startsLater(p) ? withStartLater(next, true) : next;
}

/** The one-tap default on the home screen. */
export const DEFAULT_ITEM_ID = 'rgb-full';

export const SPECIAL_LABEL = 'Special roasts';

export const MODE_LABEL: Record<Mode, string> = {
  'roast-grind-brew': 'Roast, grind, brew',
  roast: 'Roast only',
  'grind-brew': 'Grind and brew',
  grind: 'Grind only',
  brew: 'Brew only',
  maintenance: 'Care',
};

export function menuItem(id: string): MenuItem {
  const m = MENU.find((x) => x.id === id);
  if (!m) throw new Error(`No menu item ${id}`);
  return m;
}

export function profileFor(item: MenuItem): Profile {
  return profileByKey(item.profileKey);
}

/** Original grower cards kept for people who want them, not shown by default. */
export const ARCHIVED_PROFILES: readonly Profile[] = PROFILES.filter(
  (p) => !MENU.some((m) => m.profileKey === p.key),
);
