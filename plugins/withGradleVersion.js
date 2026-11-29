// OPTIONAL. By default Expo SDK 58 / React Native 0.88 writes the Gradle version it needs.
// Only if you set an environment variable does this plugin override it, e.g. (PowerShell):
//   $env:GRADLE_VERSION="9.6.0"; npx expo prebuild --platform android --clean
// It always uses the normal services.gradle.org link so the cache seeded by
// tools/setup-gradle-global.ps1 is found (no download).
const { withDangerousMod } = require('expo/config-plugins');
const fs = require('fs');
const path = require('path');

const VERSION = process.env.GRADLE_VERSION;
const FLAVOR = process.env.GRADLE_FLAVOR || 'bin';

module.exports = (config) =>
  withDangerousMod(config, ['android', (cfg) => {
    if (!VERSION) return cfg;
    const file = path.join(cfg.modRequest.platformProjectRoot, 'gradle', 'wrapper', 'gradle-wrapper.properties');
    if (fs.existsSync(file)) {
      let t = fs.readFileSync(file, 'utf8');
      const url = `https\\://services.gradle.org/distributions/gradle-${VERSION}-${FLAVOR}.zip`;
      t = t.replace(/^distributionUrl=.*$/m, 'distributionUrl=' + url);
      t = t.replace(/^distributionSha256Sum=.*\r?\n?/m, '');
      t = /^networkTimeout=/m.test(t)
        ? t.replace(/^networkTimeout=.*$/m, 'networkTimeout=300000')
        : t.trimEnd() + '\nnetworkTimeout=300000\n';
      fs.writeFileSync(file, t);
      console.log(`[withGradleVersion] wrapper -> gradle-${VERSION}-${FLAVOR}`);
    }
    return cfg;
  }]);
