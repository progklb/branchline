const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const pkg = require(path.join(root, 'package.json'));

test('package version is semver', () => {
  assert.match(pkg.version, /^\d+\.\d+\.\d+$/);
});

test('app page exists and has the core UI', () => {
  const html = fs.readFileSync(path.join(root, 'src', 'index.html'), 'utf8');
  for (const id of ['tree', 'sheet', 'q', 'newg']) assert.ok(html.includes(`id="${id}"`), `missing #${id}`);
});

test('main process entry exists', () => {
  assert.ok(fs.existsSync(path.join(root, pkg.main)));
});
