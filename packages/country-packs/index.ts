import fs from 'fs';
import path from 'path';
import countries from 'world-countries';
import zw from './zw.json';
import zm from './zm.json';
import mw from './mw.json';
import za from './za.json';
import mz from './mz.json';
import ke from './ke.json';
import india from './in.json';

export type RolloutTier = 'home' | 'sadc' | 'africa' | 'global';

export interface CountryPack {
  code: string;
  country: string;
  dialCode: string;
  currency: string;
  unit: 'hectare' | 'acre';
  defaultLanguage: string;
  languages: string[];
  crops: string[];
  markets: string[];
  dataLaw: string;
  ussdCode: string;
  mobileMoney: string[];
  tier: RolloutTier;
  isOverride: boolean;
  verified?: boolean;
}

const HANDCRAFTED_OVERRIDES: Record<string, Omit<CountryPack, 'tier' | 'isOverride'>> = {
  ZW: { ...(zw as Omit<CountryPack, 'tier' | 'isOverride'>), unit: 'hectare', verified: true },
  ZM: { ...(zm as Omit<CountryPack, 'tier' | 'isOverride'>), unit: 'hectare', verified: true },
  MW: { ...(mw as Omit<CountryPack, 'tier' | 'isOverride'>), unit: 'hectare', verified: true },
  ZA: { ...(za as Omit<CountryPack, 'tier' | 'isOverride'>), unit: 'hectare', verified: true },
  MZ: { ...(mz as Omit<CountryPack, 'tier' | 'isOverride'>), unit: 'hectare', verified: true },
  KE: { ...(ke as Omit<CountryPack, 'tier' | 'isOverride'>), unit: 'acre', verified: true },
  IN: { ...(india as Omit<CountryPack, 'tier' | 'isOverride'>), unit: 'acre', verified: true },
};

const SADC_CODES = new Set([
  'AO', 'BW', 'KM', 'CD', 'SZ', 'LS', 'MG', 'MW',
  'MU', 'MZ', 'NA', 'SC', 'ZA', 'TZ', 'ZM', 'ZW',
]);

const TIER_RANK: Record<RolloutTier, number> = {
  home: 0,
  sadc: 1,
  africa: 2,
  global: 3,
};

interface WorldCountryRecord {
  cca2: string;
  region: string;
  name: { common: string };
}

const WORLD_MAP = new Map<string, WorldCountryRecord>(
  (countries as unknown as WorldCountryRecord[]).map((c) => [c.cca2.toUpperCase(), c])
);

const GENERATED_DIR = path.join(__dirname, 'overrides');
const GENERATED_CACHE = new Map<string, Omit<CountryPack, 'tier' | 'isOverride'>>();

function loadGeneratedOverride(code: string): Omit<CountryPack, 'tier' | 'isOverride'> | null {
  if (GENERATED_CACHE.has(code)) {
    return GENERATED_CACHE.get(code) ?? null;
  }
  const filePath = path.join(GENERATED_DIR, `${code.toLowerCase()}.json`);
  if (!fs.existsSync(filePath)) return null;
  try {
    const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    GENERATED_CACHE.set(code, parsed);
    return parsed;
  } catch {
    return null;
  }
}

function inferTier(code: string, region?: string): RolloutTier {
  if (code === 'ZW') return 'home';
  if (SADC_CODES.has(code)) return 'sadc';
  if (region === 'Africa') return 'africa';
  return 'global';
}

export function getCountryPack(code: string): CountryPack {
  const normalized = (code || 'ZW').trim().toUpperCase();
  const record = WORLD_MAP.get(normalized);
  const tier = inferTier(normalized, record?.region);

  if (HANDCRAFTED_OVERRIDES[normalized]) {
    return { ...HANDCRAFTED_OVERRIDES[normalized], tier, isOverride: true, verified: true };
  }

  const generated = loadGeneratedOverride(normalized);
  if (generated) {
    return { ...generated, tier, isOverride: true, verified: Boolean(generated.verified) };
  }

  return {
    code: normalized,
    country: record?.name?.common ?? normalized,
    dialCode: '+1',
    currency: 'USD',
    unit: 'hectare',
    defaultLanguage: 'en',
    languages: ['en'],
    crops: ['maize', 'wheat', 'rice', 'soybeans', 'vegetables'],
    markets: ['Local Wholesale Market', 'National Agricultural Board'],
    dataLaw: 'National Data Protection Baseline',
    ussdCode: '',
    mobileMoney: ['Bank Transfer', 'Card'],
    tier,
    isOverride: false,
    verified: false,
  };
}

export function listCountryPacks(
  options: { query?: string; tier?: RolloutTier | 'all' } = {}
): CountryPack[] {
  const q = (options.query || '').trim().toLowerCase();
  const tierFilter = options.tier || 'all';

  return Array.from(WORLD_MAP.values())
    .map((rec) => getCountryPack(rec.cca2))
    .filter((pack) => tierFilter === 'all' || pack.tier === tierFilter)
    .filter((pack) => {
      if (!q) return true;
      return (
        pack.code.toLowerCase().includes(q) ||
        pack.country.toLowerCase().includes(q) ||
        pack.tier.toLowerCase().includes(q) ||
        pack.currency.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => {
      const rankDiff = TIER_RANK[a.tier] - TIER_RANK[b.tier];
      if (rankDiff !== 0) return rankDiff;
      if (a.code === 'ZW') return -1;
      if (b.code === 'ZW') return 1;
      if (a.verified && !b.verified) return -1;
      if (!a.verified && b.verified) return 1;
      return a.country.localeCompare(b.country);
    });
}
