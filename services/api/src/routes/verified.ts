import { Router, Request, Response } from 'express';
import crypto from 'crypto';
import { pool } from '../db';

const router = Router();

router.post('/records', async (req: Request, res: Response) => {
  try {
    const { farmerId, country = 'ZW', crop, hectares, plantingDate, fertilizerKg = 0, harvestKg } = req.body;
    if (!farmerId || !crop || !hectares || !plantingDate || harvestKg === undefined) {
      return res.status(400).json({ error: 'Missing required harvest fields' });
    }

    const lastRes = await pool.query(
      'SELECT block_hash FROM farm_records WHERE farmer_id = $1 ORDER BY created_at DESC LIMIT 1',
      [farmerId]
    );
    const prevHash = lastRes.rowCount ? lastRes.rows[0].block_hash : '0'.repeat(64);
    const payload = JSON.stringify({ farmerId, country, crop, hectares, plantingDate, fertilizerKg, harvestKg, prevHash });
    const blockHash = crypto.createHash('sha256').update(payload).digest('hex');

    const insertRes = await pool.query(
      `INSERT INTO farm_records (farmer_id, country, crop, hectares, planting_date, fertilizer_kg, harvest_kg, prev_hash, block_hash)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
      [farmerId, String(country).toUpperCase().slice(0, 2), crop, Number(hectares), plantingDate, Number(fertilizerKg), Number(harvestKg), prevHash, blockHash]
    );

    const countRes = await pool.query('SELECT COUNT(*)::int AS cnt FROM farm_records WHERE farmer_id = $1', [farmerId]);
    return res.status(201).json({ block: { ...insertRes.rows[0], blockHash }, chainLength: countRes.rows[0].cnt });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

router.get('/:farmerId/credit-score', async (req: Request, res: Response) => {
  try {
    const { farmerId } = req.params;
    const stats = await pool.query(
      'SELECT COUNT(*)::int AS total_blocks, COALESCE(SUM(harvest_kg), 0)::float AS total_yield FROM farm_records WHERE farmer_id = $1',
      [farmerId]
    );
    const totalBlocks = stats.rows[0].total_blocks;
    const verifiedYieldKg = stats.rows[0].total_yield;
    const score = Math.min(1000, 350 + totalBlocks * 85 + Math.min(300, Math.round(verifiedYieldKg / 20)));
    const grade = score >= 800 ? 'A' : score >= 650 ? 'B' : score >= 500 ? 'C' : 'D';
    return res.json({ creditScore: { score, grade, totalBlocks, verifiedYieldKg } });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;
