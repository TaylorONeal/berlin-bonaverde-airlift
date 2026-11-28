import { imageFromTemplate, MenuItem, menuItem, modeGrinds, OVERNIGHT_BASE_ID, OVERNIGHT_ID, profileFor, withGrindSeconds, withPauseMinutes } from '../protocol';
import { Prefs } from '../state/store';

/** The exact template image the home button will write, from the current picks. */
export function templateFor(prefs: Prefs): { item: MenuItem; image: Uint8Array } {
  const item = menuItem(prefs.itemId);
  let image = imageFromTemplate(profileFor(item).templateHex);
  if (item.mode === 'roast-grind-brew' && prefs.pauseMinutes != null) image = withPauseMinutes(image, prefs.pauseMinutes);
  if (modeGrinds(item.mode) && prefs.grindSeconds != null) image = withGrindSeconds(image, prefs.grindSeconds);
  return { item, image };
}

/** The line under the big button, e.g. "Full Pot. Reusable." */
export function summaryLine(prefs: Prefs, item: MenuItem): string {
  const title = summaryTitle(item);
  const parts = [title];
  if (item.mode === 'grind-brew') parts.push('From roasted beans');
  const pause = item.mode === 'roast-grind-brew' ? prefs.pauseMinutes ?? item.autoPauseMinutes ?? null : null;
  if (pause) parts.push(`Brews ${pauseShort(pause)} after roasting`);
  if (modeGrinds(item.mode) && prefs.grindSeconds != null && item.autoGrindSeconds !== prefs.grindSeconds) parts.push(`Grinds ${prefs.grindSeconds} s`);
  parts.push(prefs.multiUse ? 'Reusable' : 'Single use');
  return parts.join('. ') + '.';
}

/** The summary split for the home card panel: the drink name, then everything after it. */
export function summaryParts(prefs: Prefs, item: MenuItem): { title: string; detail: string } {
  const full = summaryLine(prefs, item);
  const title = summaryTitle(item);
  return { title, detail: full.slice(title.length + 2) };
}

/** Overnight is Full Pot with Start later on, so home names it Full Pot. */
function summaryTitle(item: MenuItem): string {
  return item.id === OVERNIGHT_ID ? menuItem(OVERNIGHT_BASE_ID).title : item.title;
}

function pauseShort(m: number) {
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  const r = m % 60;
  return r ? `${h} h ${r} min` : `${h} h`;
}
