// Metro packt die App zusammen. Hier nur eine Ergänzung: .bin-Dateien (das kleine KI-Modell der
// Fotosuche, assets/fotosuche) sollen als Datei mit in die App.
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);
config.resolver.assetExts.push('bin');

module.exports = config;
