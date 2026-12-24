import { Router, Request, Response } from 'express';
import { pool } from '../db';

const router = Router();
const NDVI_URL = process.env.NDVI_SERVICE_URL || 'http://localhost:8000';

router.get('/:id/risk', async (req: Request, res: Response) => {
  try {
    const farmId = req.params.id;
    const days = Number(req.query.days || 14);
    const farmRes = await pool.query('SELECT * FROM farms WHERE id = $1', [farmId]);
    if (farmRes.rowCount === 0) return res.status(404).json({ error: 'Farm not found' });
    const farm = farmRes.rows[0];

    const r = await fetch(`${NDVI_URL}/ndvi/assess-with-weather?lat=${farm.latitude}&lon=${farm.longitude}&days=${days}`);
    const assessment = await r.json();
    return res.json({ farm, assessment });
  } catch (err: any) {
    return res.status(502).json({ error: `Risk assessment unavailable: ${err.message}` });
  }
});

export default router;
