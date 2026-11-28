import React from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { color, MAX_SCALE, radius, space, type } from './tokens';

/**
 * A bottom sheet. The title takes the free width and shrinks or wraps, so Done
 * never leaves the screen. Optional: a back arrow before the title, and a footer
 * (a main button) pinned under the scrolling content in place of Done.
 * Android draws edge to edge, so the sheet runs under
 * both system bars and pads itself by the safe-area insets, same as iOS.
 */
export function Sheet({ visible, title, onClose, onBack, footer, closeLabel = 'Done', children }: {
  visible: boolean;
  title: string;
  onClose: () => void;
  /** Shows a back arrow before the title. */
  onBack?: () => void;
  /** Pinned under the content. When set, the Done link is not shown. */
  footer?: React.ReactNode;
  /** The top-right close link's word. Done by default; Cancel where closing saves nothing. */
  closeLabel?: string;
  children: React.ReactNode;
}) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
      <Pressable style={styles.scrim} onPress={onClose} accessibilityLabel="Close" />
      <View style={[styles.sheet, { paddingBottom: insets.bottom + space.m }]}>
        <View style={styles.handle} />
        <View style={styles.header}>
          {onBack && (
            <Pressable onPress={onBack} hitSlop={16} accessibilityRole="button" accessibilityLabel="Back" style={styles.back}>
              <Text style={styles.backText} maxFontSizeMultiplier={MAX_SCALE.control}>‹</Text>
            </Pressable>
          )}
          <Text
            style={[type.sheetTitle, styles.title]}
            accessibilityRole="header"
            numberOfLines={2}
            adjustsFontSizeToFit
            minimumFontScale={0.75}
            maxFontSizeMultiplier={MAX_SCALE.display}
          >
            {title}
          </Text>
          {!footer && (
            <Pressable onPress={onClose} hitSlop={16} accessibilityRole="button" accessibilityLabel={closeLabel} style={styles.done}>
              <Text style={styles.doneText} maxFontSizeMultiplier={MAX_SCALE.control}>{closeLabel}</Text>
            </Pressable>
          )}
        </View>
        <ScrollView style={styles.scroll} contentContainerStyle={{ paddingBottom: space.l }} showsVerticalScrollIndicator={false}>
          {children}
        </ScrollView>
        {footer && <View style={styles.footer}>{footer}</View>}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: { flex: 1, backgroundColor: 'rgba(42,27,18,0.35)' },
  sheet: { backgroundColor: color.cream, borderTopLeftRadius: radius.sheet, borderTopRightRadius: radius.sheet, paddingHorizontal: space.l, maxHeight: '88%' },
  handle: { alignSelf: 'center', width: 44, height: 5, borderRadius: 3, backgroundColor: color.paper, marginTop: space.s, marginBottom: space.m },
  header: { flexDirection: 'row', alignItems: 'center', gap: space.s, marginBottom: space.m },
  title: { flex: 1 },
  back: { minHeight: 44, minWidth: 36, justifyContent: 'center', flexShrink: 0, marginLeft: -space.xs },
  backText: { color: color.verde, fontSize: 34, lineHeight: 36, fontWeight: '600' },
  scroll: { flexGrow: 0, flexShrink: 1 },
  footer: { paddingTop: space.s },
  done: { minHeight: 44, justifyContent: 'center', paddingHorizontal: space.s, flexShrink: 0 },
  doneText: { color: color.verde, fontSize: 17, fontWeight: '700' },
});
