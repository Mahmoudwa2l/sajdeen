const { withDangerousMod } = require('@expo/config-plugins');
const fs = require('fs');
const path = require('path');

module.exports = function withModularHeaders(config) {
  return withDangerousMod(config, [
    'ios',
    async (config) => {
      const podfile = path.join(config.modRequest.platformProjectRoot, 'Podfile');
      let contents = fs.readFileSync(podfile, 'utf8');

      // Inject `use_modular_headers!` inside the target block.
      if (!contents.includes('use_modular_headers!')) {
        const targetRegex = /target\s+['"][^'"]+['"]\s+do/;
        const match = contents.match(targetRegex);
        if (match) {
          const index = match.index + match[0].length;
          contents =
            contents.slice(0, index) +
            '\n  use_modular_headers!' +
            contents.slice(index);
          console.log('[withModularHeaders] Added use_modular_headers! to Podfile');
        } else {
          // Fallback: prepend to Podfile
          contents = 'use_modular_headers!\n' + contents;
          console.log('[withModularHeaders] Prepended use_modular_headers! to Podfile (fallback)');
        }
        fs.writeFileSync(podfile, contents);
      }
      return config;
    },
  ]);
};
