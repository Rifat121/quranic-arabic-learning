const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);
// Allow the bundled content database (assets/content.db) as an asset.
config.resolver.assetExts.push('db');

module.exports = config;
