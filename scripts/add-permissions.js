// Adds the location permissions to the native projects after `npx cap add android` / `npx cap add ios`.
// Safe to run many times: it only adds what is missing.
const fs = require('fs');

function patch(file, fn) {
  if (!fs.existsSync(file)) return 'missing';
  const before = fs.readFileSync(file, 'utf8');
  const after = fn(before);
  if (after === before) return 'unchanged';
  fs.writeFileSync(file, after);
  return 'updated';
}

const manifest = 'android/app/src/main/AndroidManifest.xml';
const lines = [
  ['android.permission.ACCESS_COARSE_LOCATION', '<uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />'],
  ['android.permission.ACCESS_FINE_LOCATION', '<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />'],
  ['android.hardware.location.gps', '<uses-feature android:name="android.hardware.location.gps" />']
];
const a = patch(manifest, (s) => {
  const add = lines.filter(([key]) => !s.includes(key)).map(([, l]) => '    ' + l);
  return add.length ? s.replace('<application', add.join('\n') + '\n\n    <application') : s;
});
console.log('Android:', a === 'missing' ? 'no android project yet (run: npx cap add android)' :
  a === 'updated' ? 'location permissions added' : 'already set');

const plist = 'ios/App/App/Info.plist';
const i = patch(plist, (s) => s.includes('NSLocationWhenInUseUsageDescription') ? s :
  s.replace(/<\/dict>\s*<\/plist>\s*$/, '\t<key>NSLocationWhenInUseUsageDescription</key>\n' +
    '\t<string>OnTHEwAY uses your location to find mechanics, gas stations and repair shops near you.</string>\n</dict>\n</plist>\n'));
console.log('iOS:', i === 'missing' ? 'no ios project yet (run: npx cap add ios)' :
  i === 'updated' ? 'location permission text added' : 'already set');
