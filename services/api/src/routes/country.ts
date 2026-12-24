import { Router, Request, Response } from 'express';
import {
  getCountryPack,
  listCountryPacks,
  RolloutTier,
} from '../../../../packages/country-packs';

const router = Router();
const VALID_TIERS = new Set<RolloutTier>(['home', 'sadc', 'africa', 'global']);

router.get('/countries', (req: Request, res: Response) => {
  const query = typeof req.query.q === 'string' ? req.query.q : '';
  const rawTier = typeof req.query.tier === 'string' ? req.query.tier.toLowerCase() : 'all';
  const tier: RolloutTier | 'all' =
    rawTier !== 'all' && VALID_TIERS.has(rawTier as RolloutTier)
      ? (rawTier as RolloutTier)
      : 'all';

  const packs = listCountryPacks({ query, tier });
  return res.json({ count: packs.length, tier, query, countries: packs });
});

router.get('/country/:code', (req: Request, res: Response) => {
  const code = String(req.params.code || '').trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(code)) {
    return res.status(400).json({ error: 'Country code must be a 2-letter ISO code.' });
  }
  const pack = getCountryPack(code);
  return res.json({ pack });
});

export default router;
