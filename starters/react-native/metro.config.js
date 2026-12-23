const {getDefaultConfig, mergeConfig} = require('@react-native/metro-config');

/**
 * Metro configuration
 * https://reactnative.dev/docs/metro
 *
 * @type {import('@react-native/metro-config').MetroConfig}
 */
const config = {
  // Babel writes the RN_PUBLIC_ values into the code, so a new value needs a new cache.
  cacheVersion: JSON.stringify(
    Object.entries(process.env)
      .filter(([name]) => name.startsWith('RN_PUBLIC_'))
      .sort(),
  ),
};

module.exports = mergeConfig(getDefaultConfig(__dirname), config);
