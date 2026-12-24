// The Android build stays portrait-locked but must not require a portrait screen,
// or Google Play hides it from devices that don't report one.
const { addOptionalPortrait } = require('../../plugins/withOptionalPortrait');

it('marks the portrait screen feature optional, once', () => {
  const manifest = {
    manifest: {
      'uses-feature': [
        { $: { 'android:name': 'android.hardware.screen.portrait', 'android:required': 'true' } },
        { $: { 'android:name': 'android.hardware.nfc', 'android:required': 'false' } },
      ],
    },
  };
  const out = addOptionalPortrait(addOptionalPortrait(manifest)).manifest['uses-feature'];
  const portrait = out.filter((f: { $: Record<string, string> }) => f.$['android:name'] === 'android.hardware.screen.portrait');
  expect(portrait).toEqual([{ $: { 'android:name': 'android.hardware.screen.portrait', 'android:required': 'false' } }]);
  expect(out).toHaveLength(2);
});

it('adds the feature when the manifest lists none', () => {
  const out = addOptionalPortrait({ manifest: {} }).manifest['uses-feature'];
  expect(out).toEqual([{ $: { 'android:name': 'android.hardware.screen.portrait', 'android:required': 'false' } }]);
});
