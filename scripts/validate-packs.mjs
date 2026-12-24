import fs from 'fs';
import path from 'path';
import countries from 'world-countries';

const baseDir = path.join(process.cwd(), 'packages/country-packs');
const overridesDir = path.join(baseDir, 'overrides');
const HANDCRAFTED = ['zw.json', 'zm.json', 'mw.json', 'za.json', 'mz.json', 'ke.json', 'in.json'];
const SADC = new Set(['AO','BW','KM','CD','SZ','LS','MG','MW','MU','MZ','NA','SC','ZA','TZ','ZM','ZW']);

let invalid = 0;
for (const file of HANDCRAFTED) {
  try { JSON.parse(fs.readFileSync(path.join(baseDir, file), 'utf8')); }
  catch (e) { invalid++; console.error('INVALID:', file, e.message); }
}

const overrideFiles = fs.existsSync(overridesDir)
  ? fs.readdirSync(overridesDir).filter((f) => f.endsWith('.json'))
  : [];

for (const file of overrideFiles) {
  try { JSON.parse(fs.readFileSync(path.join(overridesDir, file), 'utf8')); }
  catch (e) { invalid++; console.error('INVALID:', file, e.message); }
}

const counts = { home: 0, sadc: 0, africa: 0, global: 0 };
for (const c of countries) {
  const code = (c.cca2 || '').toUpperCase();
  if (!/^[A-Z]{2}$/.test(code)) continue;
  const tier = code === 'ZW' ? 'home' : SADC.has(code) ? 'sadc' : c.region === 'Africa' ? 'africa' : 'global';
  counts[tier]++;
}

console.log({ invalid, handcrafted: HANDCRAFTED.length, overrides: overrideFiles.length, counts });
if (invalid > 0) process.exit(1);
