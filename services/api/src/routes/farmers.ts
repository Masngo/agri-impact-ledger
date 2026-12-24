import { Router, Request, Response } from 'express';
import { pool } from '../db';

const router = Router();

router.post('/register', async (req: Request, res: Response) => {
  try {
    const { countryCode = 'ZW', language = 'en', phone, primaryCrop = 'maize', consent = true } = req.body;
    if (!phone) return res.status(400).json({ error: 'phone is required' });
    const result = await pool.query(
      `INSERT INTO farmers (country_code, language, phone, primary_crop, consent)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [String(countryCode).toUpperCase().slice(0, 2), language, phone, primaryCrop, Boolean(consent)]
    );
    return res.status(201).json({ farmer: result.rows[0] });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;
