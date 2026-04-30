const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);

// Required for expo-sqlite on web (loads wa-sqlite wasm worker asset).
config.resolver.assetExts = [...config.resolver.assetExts, "wasm"];

module.exports = config;
