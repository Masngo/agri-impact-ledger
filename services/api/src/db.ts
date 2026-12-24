import { Pool } from 'pg';

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://afi_user:afi_pass@localhost:5432/afi_global',
});
