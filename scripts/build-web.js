const fs = require('node:fs');
const path = require('node:path');
const esbuild = require('esbuild');

const root = path.resolve(__dirname, '..');
const output = path.join(root, 'www');
const webFiles = [
  'index.html',
  'style.css',
  'script.js',
  'messages.js',
  'service-worker.js',
  'manifest.webmanifest'
];

fs.mkdirSync(output, { recursive: true });
webFiles.forEach(file => fs.copyFileSync(path.join(root, file), path.join(output, file)));
fs.cpSync(path.join(root, 'assets'), path.join(output, 'assets'), { recursive: true });
esbuild.buildSync({
  entryPoints: [path.join(__dirname, 'native-plugins.android.js')],
  bundle: true,
  outfile: path.join(output, 'native-plugins.js'),
  platform: 'browser',
  format: 'iife',
  target: 'es2020'
});
