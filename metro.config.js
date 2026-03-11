// https://docs.expo.dev/guides/customizing-metro
const { getDefaultConfig } = require("expo/metro-config");
const path = require("path");

const config = getDefaultConfig(__dirname);

// Add .db to asset extensions so Metro bundles SQLite database files
config.resolver.assetExts.push("db");

// Redirect all .wasm imports to an empty stub.
// expo-sqlite's web worker imports wa-sqlite.wasm which Metro cannot process.
const wasmStub = path.resolve(__dirname, "wasm-stub.js");
const originalResolveRequest = config.resolver.resolveRequest;
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName.endsWith(".wasm")) {
    return { type: "sourceFile", filePath: wasmStub };
  }
  if (originalResolveRequest) {
    return originalResolveRequest(context, moduleName, platform);
  }
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
