import React, { useEffect, useState } from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';
import Slider from './Slider';
import {
  GRIND_CHOICES,
  MAX_TICK,
  PICKER_MODES,
  Pick,
  PickerMode,
  baseItemId,
  grindSeconds,
  imageFromTemplate,
  menuItem,
  minutesFromTick,
  modeGrinds,
  pauseLabel,
  pauseMinutes,
  pickerModeFor,
  profileFor,
  startsLater,
  tickFromMinutes,
  withItem,
  withStartLater,
} from '../protocol';
import { PressScale } from '../ui/Pressable';
import { Sheet } from '../ui/Sheet';
import { color, MAX_SCALE, radius, space, touch, type } from '../ui/tokens';
import { Prefs } from '../state/store';

/**
 * The card picker, in two steps.
 * Step 1 asks what goes in the machine and what comes out (four modes).
 * Step 2 shows only that mode's cards. "Use this card" saves the pick;
 * closing the sheet any other way keeps the card you had.
 */
export function DrinkSheet({ visible, prefs, onChange, onClose }: { visible: boolean; prefs: Prefs; onChange: (p: Partial<Prefs>) => void; onClose: () => void }) {
  const [draft, setDraft] = useState<Pick>(pickOf(prefs));
  const [modeKey, setModeKey] = useState<PickerMode['key'] | null>(null);

  // Each time the sheet opens, start from the saved card, on step 1.
  useEffect(() => {
    if (visible) {
      setDraft(pickOf(prefs));
      setModeKey(null);
    }
  }, [visible]); // eslint-disable-line react-hooks/exhaustive-deps

  const mode = modeKey ? PICKER_MODES.find((m) => m.key === modeKey) ?? null : null;
  const draftMode = pickerModeFor(draft.itemId)?.key;

  if (!mode) {
    return (
      <Sheet visible={visible} title="What are we making?" onClose={onClose} closeLabel="Cancel">
        <Text style={[type.secondary, styles.lead]}>Start with what goes in the machine.</Text>
        <View style={styles.list}>
          {PICKER_MODES.map((m) => {
            const on = m.key === draftMode;
            return (
              <PressScale
                key={m.key}
                onPress={() => setModeKey(m.key)}
                style={[styles.tile, on && styles.tileOn]}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                accessibilityLabel={`${m.title}: ${m.input} to ${m.output}`}
              >
                <View style={styles.rowText}>
                  <Text style={styles.tileTitle} maxFontSizeMultiplier={MAX_SCALE.control}>{m.title}</Text>
                  <View style={styles.flow}>
                    <Text style={styles.flowWord} maxFontSizeMultiplier={MAX_SCALE.control}>{m.input}</Text>
                    <Text style={styles.flowArrow} maxFontSizeMultiplier={MAX_SCALE.control}>→</Text>
                    <Text style={[styles.flowWord, styles.flowOut]} maxFontSizeMultiplier={MAX_SCALE.control}>{m.output}</Text>
                  </View>
                </View>
                {on ? <Check /> : <Text style={styles.chevron}>›</Text>}
              </PressScale>
            );
          })}
        </View>
      </Sheet>
    );
  }

  const inThisMode = draftMode === mode.key;
  const selected = inThisMode ? baseItemId(draft.itemId) : '';
  const current = menuItem(draft.itemId);
  const template = imageFromTemplate(profileFor(current).templateHex);
  const later = startsLater(draft);
  const pause = draft.pauseMinutes ?? pauseMinutes(template);
  const grind = draft.grindSeconds ?? grindSeconds(template);
  const pick = (id: string) => setDraft((d) => withItem(d, id));

  return (
    <Sheet
      visible={visible}
      title={mode.title}
      onClose={onClose}
      onBack={() => setModeKey(null)}
      footer={
        <PressScale
          onPress={() => {
            if (!inThisMode) return;
            onChange(draft);
            onClose();
          }}
          style={[styles.use, !inThisMode && styles.useOff]}
          accessibilityRole="button"
          accessibilityState={{ disabled: !inThisMode }}
          accessibilityLabel="Use this card"
        >
          <Text style={styles.useText} maxFontSizeMultiplier={MAX_SCALE.control}>{inThisMode ? 'Use this card' : 'Pick a card'}</Text>
        </PressScale>
      }
    >
      <Text style={[type.secondary, styles.lead]}>{mode.input} in, {mode.output.toLowerCase()} out.</Text>
      <Rows ids={mode.itemIds} selected={selected} onPick={pick} />
      {mode.extra && (
        <>
          <Text style={[styles.groupLabel, { marginTop: space.l }]}>{mode.extra.label}</Text>
          <Text style={[type.caption, { marginBottom: space.s }]}>Named roasts shared by fellow owners.</Text>
          <Rows ids={mode.extra.itemIds} selected={selected} onPick={pick} />
        </>
      )}

      {inThisMode && current.mode === 'roast-grind-brew' && (
        <View style={[styles.panel, { marginTop: space.l }]}>
          <View style={styles.panelRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.panelTitle}>Start later</Text>
              <Text style={type.caption}>Roast now, brew when you wake up.</Text>
            </View>
            <Switch
              value={later}
              onValueChange={(on) => setDraft((d) => withStartLater(d, on))}
              trackColor={{ true: color.verde, false: color.oakLight }}
              thumbColor={color.white}
              accessibilityLabel="Start later"
            />
          </View>
          {later && (
            <>
              <View style={styles.panelRow}>
                <Text style={styles.groupLabel}>Brew after roasting</Text>
                <Text style={styles.pauseValue}>{pauseLabel(pause)}</Text>
              </View>
              <Slider
                value={tickFromMinutes(pause)}
                max={MAX_TICK}
                onChange={(tick) => setDraft((d) => ({ ...d, pauseMinutes: minutesFromTick(tick) }))}
                accessibilityLabel="Brew after roasting"
                accessibilityValueText={pauseLabel(pause)}
              />
              <Text style={type.caption}>Up to 24 hours.</Text>
            </>
          )}
        </View>
      )}

      {inThisMode && modeGrinds(current.mode) && (
        <View style={[styles.panel, { marginTop: space.m }]}>
          <Text style={styles.groupLabel}>Grind time</Text>
          <View style={styles.grindRow} accessibilityRole="radiogroup">
            {GRIND_CHOICES.map((s) => {
              const on = s === grind;
              return (
                <PressScale
                  key={s}
                  onPress={() => setDraft((d) => ({ ...d, grindSeconds: s }))}
                  style={[styles.grindChip, on && styles.grindChipOn]}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: on }}
                  accessibilityLabel={`Grind ${s} seconds`}
                >
                  <Text style={[styles.grindText, on && styles.grindTextOn]}>{s} s</Text>
                </PressScale>
              );
            })}
          </View>
          <Text style={type.caption}>About 45 s for 50 g of beans, 60 s for 70 g, 75 s for 90 g. Too short leaves beans in the grinder.</Text>
        </View>
      )}
    </Sheet>
  );
}

function Rows({ ids, selected, onPick }: { ids: readonly string[]; selected: string; onPick: (id: string) => void }) {
  return (
    <View style={styles.list} accessibilityRole="radiogroup">
      {ids.map((id) => {
        const m = menuItem(id);
        const on = id === selected;
        return (
          <PressScale
            key={id}
            onPress={() => onPick(id)}
            style={[styles.row, on && styles.rowOn]}
            accessibilityRole="radio"
            accessibilityState={{ selected: on }}
            accessibilityLabel={`${m.title}, ${m.detail}`}
          >
            <View style={styles.rowText}>
              <Text style={styles.rowTitle} numberOfLines={1} maxFontSizeMultiplier={MAX_SCALE.control}>{m.title}</Text>
              <Text style={styles.rowDetail} numberOfLines={2} maxFontSizeMultiplier={MAX_SCALE.control}>{m.detail}</Text>
            </View>
            {on && <Check />}
          </PressScale>
        );
      })}
    </View>
  );
}

function Check() {
  return (
    <View style={styles.check} accessibilityElementsHidden importantForAccessibility="no">
      <Text style={styles.checkMark}>✓</Text>
    </View>
  );
}

function pickOf(p: Prefs): Pick {
  return { itemId: p.itemId, pauseMinutes: p.pauseMinutes, grindSeconds: p.grindSeconds };
}

const styles = StyleSheet.create({
  lead: { marginBottom: space.m },
  list: { gap: space.s },
  tile: { minHeight: 84, flexDirection: 'row', alignItems: 'center', gap: space.m, paddingHorizontal: space.m, paddingVertical: space.m, borderRadius: radius.min, backgroundColor: color.paper, borderWidth: 2, borderColor: 'transparent' },
  tileOn: { borderColor: color.verde },
  tileTitle: { fontSize: 19, fontWeight: '700', color: color.espresso },
  flow: { flexDirection: 'row', alignItems: 'center', gap: space.s, marginTop: 2, flexWrap: 'wrap' },
  flowWord: { ...type.secondary },
  flowArrow: { fontSize: 16, color: color.oak, fontWeight: '700' },
  flowOut: { color: color.verde, fontWeight: '700' },
  chevron: { fontSize: 28, color: color.bark, width: 28, textAlign: 'center' },
  row: { minHeight: 68, flexDirection: 'row', alignItems: 'center', gap: space.m, paddingHorizontal: space.m, paddingVertical: space.s, borderRadius: radius.min, backgroundColor: color.paper, borderWidth: 2, borderColor: 'transparent' },
  rowOn: { borderColor: color.verde, backgroundColor: color.white },
  rowText: { flex: 1 },
  rowTitle: { fontSize: 17, fontWeight: '700', color: color.espresso },
  rowDetail: { ...type.caption },
  check: { width: 28, height: 28, borderRadius: 14, backgroundColor: color.verde, alignItems: 'center', justifyContent: 'center' },
  checkMark: { color: color.white, fontSize: 16, fontWeight: '800' },
  groupLabel: { ...type.caption, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: space.s },
  panel: { backgroundColor: color.paper, borderRadius: radius.card, padding: space.m, gap: space.s },
  panelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: space.s, flexWrap: 'wrap' },
  panelTitle: { fontSize: 17, fontWeight: '700', color: color.espresso },
  pauseValue: { fontSize: 17, fontWeight: '700', color: color.verde },
  grindRow: { flexDirection: 'row', flexWrap: 'wrap', gap: space.s },
  grindChip: { minWidth: 84, minHeight: touch.min, paddingHorizontal: space.m, borderRadius: radius.chip, backgroundColor: color.cream, alignItems: 'center', justifyContent: 'center' },
  grindChipOn: { backgroundColor: color.verde },
  grindText: { fontSize: 17, fontWeight: '700', color: color.espresso },
  grindTextOn: { color: color.white },
  use: { minHeight: touch.min, borderRadius: radius.pill, backgroundColor: color.verde, alignItems: 'center', justifyContent: 'center' },
  useOff: { opacity: 0.4 },
  useText: { color: color.white, fontSize: 18, fontWeight: '700' },
});
