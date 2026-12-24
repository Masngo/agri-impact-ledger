import fs from 'fs';
import path from 'path';
import countries from 'world-countries';

const outDir = path.join(process.cwd(), 'packages/country-packs/overrides');
fs.mkdirSync(outDir, { recursive: true });

const HANDCRAFTED = new Set(['ZW', 'ZM', 'MW', 'ZA', 'MZ', 'KE', 'IN']);
const SADC = new Set(['AO','BW','KM','CD','SZ','LS','MG','MW','MU','MZ','NA','SC','ZA','TZ','ZM','ZW']);
const ACRE = new Set(['US','LR','MM','KE','IN','EG']);

const REGIONAL_CROPS = {
  sadc: ['maize', 'sorghum', 'groundnuts', 'beans', 'cassava'],
  africa: ['maize', 'cassava', 'millet', 'rice', 'cowpeas'],
  americas: ['maize', 'soybeans', 'wheat', 'beans', 'coffee'],
  europe: ['wheat', 'barley', 'rapeseed', 'potatoes', 'sugar beet'],
  asia: ['rice', 'wheat', 'maize', 'soybeans', 'vegetables'],
  oceania: ['wheat', 'barley', 'canola', 'sheep/pasture', 'horticulture'],
};

const regionCrops = (code, region) => {
  if (SADC.has(code)) return REGIONAL_CROPS.sadc;
  if (region === 'Africa') return REGIONAL_CROPS.africa;
  if (region === 'Americas') return REGIONAL_CROPS.americas;
  if (region === 'Europe') return REGIONAL_CROPS.europe;
  if (region === 'Asia') return REGIONAL_CROPS.asia;
  return REGIONAL_CROPS.oceania;
};

const dialCodeFor = (idd) => {
  if (!idd || !idd.root) return '+1';
  const suffixes = Array.isArray(idd.suffixes) ? idd.suffixes : [];
  return suffixes.length === 1 ? idd.root + suffixes[0] : idd.root;
};

let generated = 0;
for (const c of countries) {
  const code = (c.cca2 || '').toUpperCase();
  if (!/^[A-Z]{2}$/.test(code) || HANDCRAFTED.has(code)) continue;
  const langs = c.languages ? Object.keys(c.languages) : ['en'];
  const currencies = c.currencies ? Object.keys(c.currencies) : ['USD'];
  const pack = {
    code,
    country: c.name?.common ?? code,
    dialCode: dialCodeFor(c.idd),
    currency: currencies[0] || 'USD',
    unit: ACRE.has(code) ? 'acre' : 'hectare',
    defaultLanguage: langs[0] || 'en',
    languages: langs.length ? langs : ['en'],
    crops: regionCrops(code, c.region),
    markets: ['Local Wholesale Market', 'National Agricultural Board'],
    dataLaw: c.region === 'Europe' ? 'GDPR / National Data Protection Act' : 'National Data Protection Baseline',
    ussdCode: '',
    mobileMoney: c.region === 'Africa' ? ['Mobile Money', 'Bank Transfer'] : ['Bank Transfer', 'Card'],
    verified: false,
  };
  fs.writeFileSync(path.join(outDir, `${code.toLowerCase()}.json`), JSON.stringify(pack, null, 2) + '\n');
  generated++;
}

console.log(`Generated ${generated} baseline override files in packages/country-packs/overrides/`);
