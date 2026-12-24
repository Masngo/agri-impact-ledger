'use client';

import { useEffect, useState } from 'react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

type RolloutTier = 'all' | 'home' | 'sadc' | 'africa' | 'global';

interface CountryPack {
  code: string;
  country: string;
  currency: string;
  dialCode: string;
  unit: 'hectare' | 'acre';
  defaultLanguage: string;
  languages: string[];
  crops: string[];
  markets: string[];
  dataLaw: string;
  tier: Exclude<RolloutTier, 'all'>;
  isOverride: boolean;
}

interface CreditScoreResult {
  score: number;
  grade: string;
  totalBlocks: number;
  verifiedYieldKg: number;
}

const TIER_LABELS: Array<{ key: RolloutTier; label: string }> = [
  { key: 'all', label: 'All' },
  { key: 'home', label: 'ZW (Home)' },
  { key: 'sadc', label: 'SADC' },
  { key: 'africa', label: 'Africa' },
  { key: 'global', label: 'Global' },
];

export default function AFIDashboardPage() {
  const [tier, setTier] = useState<RolloutTier>('all');
  const [search, setSearch] = useState('');
  const [countries, setCountries] = useState<CountryPack[]>([]);
  const [countryCode, setCountryCode] = useState('ZW');
  const [pack, setPack] = useState<CountryPack | null>(null);
  const [online, setOnline] = useState(true);
  const [statusMsg, setStatusMsg] = useState('');
  const [phone, setPhone] = useState('0771234567');
  const [primaryCrop, setPrimaryCrop] = useState('maize');
  const [farmerId, setFarmerId] = useState('00000000-0000-4000-8000-000000000001');
  const [hectares, setHectares] = useState('1.5');
  const [harvestKg, setHarvestKg] = useState('1800');
  const [fertilizerKg, setFertilizerKg] = useState('50');
  const [plantingDate, setPlantingDate] = useState('2026-11-15');
  const [lastHash, setLastHash] = useState('');
  const [creditScore, setCreditScore] = useState<CreditScoreResult | null>(null);

  useEffect(() => {
    setOnline(navigator.onLine);
    const onOnline = () => setOnline(true);
    const onOffline = () => setOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  useEffect(() => {
    const params = new URLSearchParams();
    if (tier !== 'all') params.set('tier', tier);
    if (search.trim()) params.set('q', search.trim());
    fetch(`${API_URL}/api/countries?${params.toString()}`)
      .then((res) => res.json())
      .then((data) => {
        const list: CountryPack[] = Array.isArray(data.countries) ? data.countries : [];
        setCountries(list);
        if (list.length > 0 && !list.some((c) => c.code === countryCode)) {
          setCountryCode(list[0].code);
        }
      })
      .catch(() => setStatusMsg('API unreachable — check that Docker/API is running on :4000.'));
  }, [tier, search, countryCode]);

  useEffect(() => {
    fetch(`${API_URL}/api/country/${countryCode}`)
      .then((res) => res.json())
      .then((data) => {
        if (!data.pack) return;
        setPack(data.pack);
        if (data.pack.crops?.length) setPrimaryCrop(data.pack.crops[0]);
      })
      .catch(() => {});
  }, [countryCode]);

  async function handleRegisterFarmer(e: React.FormEvent) {
    e.preventDefault();
    setStatusMsg('Registering farmer...');
    try {
      const res = await fetch(`${API_URL}/api/farmers/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ countryCode, language: pack?.defaultLanguage || 'en', phone, primaryCrop, consent: true }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Registration failed');
      setFarmerId(data.farmer.id);
      setStatusMsg(`Registered farmer: ${data.farmer.id}`);
    } catch (err: any) {
      setStatusMsg(`Error: ${err.message}`);
    }
  }

  async function handleAddRecord(e: React.FormEvent) {
    e.preventDefault();
    setStatusMsg('Appending SHA-256 ledger block...');
    try {
      const res = await fetch(`${API_URL}/api/verified/records`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          farmerId, country: countryCode, crop: primaryCrop,
          hectares: Number(hectares), plantingDate, fertilizerKg: Number(fertilizerKg), harvestKg: Number(harvestKg),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to log harvest');
      setLastHash(data.block?.blockHash || '');
      setStatusMsg(`Verified block #${data.chainLength} committed to PostgreSQL.`);
      await fetchCreditScore(farmerId);
    } catch (err: any) {
      setStatusMsg(`Error: ${err.message}`);
    }
  }

  async function fetchCreditScore(targetId: string) {
    try {
      const res = await fetch(`${API_URL}/api/verified/${targetId}/credit-score`);
      const data = await res.json();
      if (res.ok) setCreditScore(data.creditScore);
    } catch {}
  }

  return (
    <main style={{ maxWidth: 980, margin: '0 auto', padding: '2rem 1.25rem', fontFamily: 'system-ui, sans-serif' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '1.75rem' }}>AFI Global v2.0</h1>
          <p style={{ margin: '0.25rem 0 0', color: '#475569' }}>Tiered Rollout (ZW &rarr; SADC &rarr; Africa &rarr; Global) &amp; Offline-First Ledger</p>
        </div>
        <span style={{ padding: '0.35rem 0.75rem', borderRadius: 999, fontSize: '0.85rem', fontWeight: 600, background: online ? '#dcfce7' : '#fef3c7', color: online ? '#166534' : '#92400e' }}>
          {online ? 'Online' : 'Offline Mode'}
        </span>
      </header>

      <section style={{ padding: '1.25rem', background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, marginBottom: '1.25rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            <h2 style={{ margin: 0, fontSize: '1.15rem', marginRight: '0.5rem' }}>Country Pack</h2>
            {TIER_LABELS.map((item) => {
              const active = tier === item.key;
              return (
                <button key={item.key} type="button" onClick={() => setTier(item.key)}
                  style={{ padding: '0.3rem 0.7rem', borderRadius: 999, border: active ? '1px solid #15803d' : '1px solid #cbd5e1', background: active ? '#15803d' : '#fff', color: active ? '#fff' : '#334155', fontSize: '0.82rem', fontWeight: 600, cursor: 'pointer' }}>
                  {item.label}
                </button>
              );
            })}
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <input type="search" placeholder="Search country or ISO..." value={search} onChange={(e) => setSearch(e.target.value)}
              style={{ padding: '0.45rem 0.7rem', borderRadius: 8, border: '1px solid #cbd5e1', minWidth: 190 }} />
            <select value={countryCode} onChange={(e) => setCountryCode(e.target.value)}
              style={{ padding: '0.45rem 0.75rem', borderRadius: 8, border: '1px solid #cbd5e1' }}>
              {countries.map((c) => (
                <option key={c.code} value={c.code}>{c.country} ({c.code}) — {c.tier.toUpperCase()}</option>
              ))}
            </select>
          </div>
        </div>
        {pack && (
          <div style={{ marginTop: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.6rem', flexWrap: 'wrap' }}>
              <strong>{pack.country}</strong>
              <span style={{ fontSize: '0.75rem', fontWeight: 600, padding: '0.15rem 0.55rem', borderRadius: 999, background: pack.isOverride ? '#dbeafe' : '#f1f5f9', color: pack.isOverride ? '#1d4ed8' : '#475569' }}>
                {pack.isOverride ? 'Verified Local Pack' : 'Global Baseline'}
              </span>
              <span style={{ fontSize: '0.8rem', color: '#64748b' }}>Tier: {pack.tier.toUpperCase()} &bull; Unit: {pack.unit}</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.75rem', fontSize: '0.9rem' }}>
              <div><strong>Currency:</strong> {pack.currency} ({pack.dialCode})</div>
              <div><strong>Data Law:</strong> {pack.dataLaw}</div>
              <div><strong>Languages:</strong> {pack.languages.join(', ')}</div>
              <div><strong>Markets:</strong> {pack.markets.join(', ')}</div>
            </div>
          </div>
        )}
      </section>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.25rem' }}>
        <form onSubmit={handleRegisterFarmer} style={{ padding: '1.25rem', background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12 }}>
          <h2 style={{ marginTop: 0, fontSize: '1.15rem' }}>1. Register Farmer</h2>
          <label style={{ display: 'block', marginBottom: '0.75rem', fontSize: '0.9rem' }}>Phone
            <input value={phone} onChange={(e) => setPhone(e.target.value)} style={{ display: 'block', width: '100%', padding: '0.5rem', marginTop: 4, borderRadius: 6, border: '1px solid #cbd5e1' }} />
          </label>
          <label style={{ display: 'block', marginBottom: '0.75rem', fontSize: '0.9rem' }}>Primary Crop
            <input value={primaryCrop} onChange={(e) => setPrimaryCrop(e.target.value)} style={{ display: 'block', width: '100%', padding: '0.5rem', marginTop: 4, borderRadius: 6, border: '1px solid #cbd5e1' }} />
          </label>
          <button type="submit" style={{ padding: '0.55rem 1rem', background: '#15803d', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 600 }}>Register Farmer</button>
          <p style={{ fontSize: '0.8rem', color: '#475569', marginTop: '0.75rem', wordBreak: 'break-all' }}>Active Farmer ID: <code>{farmerId}</code></p>
        </form>

        <form onSubmit={handleAddRecord} style={{ padding: '1.25rem', background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12 }}>
          <h2 style={{ marginTop: 0, fontSize: '1.15rem' }}>2. Log Verified Harvest</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '0.75rem' }}>
            <label style={{ fontSize: '0.9rem' }}>Area ({pack?.unit || 'hectare'})
              <input type="number" step="0.1" value={hectares} onChange={(e) => setHectares(e.target.value)} style={{ display: 'block', width: '100%', padding: '0.5rem', marginTop: 4, borderRadius: 6, border: '1px solid #cbd5e1' }} />
            </label>
            <label style={{ fontSize: '0.9rem' }}>Harvest (kg)
              <input type="number" value={harvestKg} onChange={(e) => setHarvestKg(e.target.value)} style={{ display: 'block', width: '100%', padding: '0.5rem', marginTop: 4, borderRadius: 6, border: '1px solid #cbd5e1' }} />
            </label>
            <label style={{ fontSize: '0.9rem' }}>Fertilizer (kg)
              <input type="number" value={fertilizerKg} onChange={(e) => setFertilizerKg(e.target.value)} style={{ display: 'block', width: '100%', padding: '0.5rem', marginTop: 4, borderRadius: 6, border: '1px solid #cbd5e1' }} />
            </label>
            <label style={{ fontSize: '0.9rem' }}>Planting Date
              <input type="date" value={plantingDate} onChange={(e) => setPlantingDate(e.target.value)} style={{ display: 'block', width: '100%', padding: '0.5rem', marginTop: 4, borderRadius: 6, border: '1px solid #cbd5e1' }} />
            </label>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button type="submit" style={{ padding: '0.55rem 1rem', background: '#0f172a', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 600 }}>Add Harvest Block</button>
            <button type="button" onClick={() => fetchCreditScore(farmerId)} style={{ padding: '0.55rem 1rem', background: '#e2e8f0', color: '#0f172a', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 600 }}>Refresh Score</button>
          </div>
        </form>
      </div>

      {(statusMsg || lastHash || creditScore) && (
        <section style={{ marginTop: '1.25rem', padding: '1.25rem', background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12 }}>
          {statusMsg && <p style={{ margin: '0 0 0.5rem', fontWeight: 500 }}>{statusMsg}</p>}
          {lastHash && <p style={{ margin: '0 0 0.75rem', fontSize: '0.82rem', color: '#334155', wordBreak: 'break-all' }}><strong>Latest SHA-256 Block Hash:</strong> <code>{lastHash}</code></p>}
          {creditScore && (
            <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', fontSize: '0.95rem' }}>
              <div><strong>Credit Score:</strong> {creditScore.score} / 1000</div>
              <div><strong>Grade:</strong> {creditScore.grade}</div>
              <div><strong>Ledger Blocks:</strong> {creditScore.totalBlocks}</div>
              <div><strong>Verified Yield:</strong> {creditScore.verifiedYieldKg} kg</div>
            </div>
          )}
        </section>
      )}
    </main>
  );
}
