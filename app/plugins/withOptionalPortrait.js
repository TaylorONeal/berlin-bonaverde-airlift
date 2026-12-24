// The app is portrait-only, so Android infers that it needs a portrait screen
// (android.hardware.screen.portrait). Google Play then hides it from devices that
// don't report that feature and warns about it. Marking the feature optional keeps
// the portrait lock and lets those devices install the app.
const { withAndroidManifest } = require('expo/config-plugins');

const FEATURE = 'android.hardware.screen.portrait';

function addOptionalPortrait(manifest) {
  const root = manifest.manifest;
  root['uses-feature'] = (root['uses-feature'] ?? []).filter((f) => f.$?.['android:name'] !== FEATURE);
  root['uses-feature'].push({ $: { 'android:name': FEATURE, 'android:required': 'false' } });
  return manifest;
}

module.exports = (config) =>
  withAndroidManifest(config, (c) => {
    c.modResults = addOptionalPortrait(c.modResults);
    return c;
  });
module.exports.addOptionalPortrait = addOptionalPortrait;
