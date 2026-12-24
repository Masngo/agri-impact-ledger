CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS farmers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  country_code CHAR(2) NOT NULL DEFAULT 'ZW',
  language VARCHAR(16) NOT NULL DEFAULT 'en',
  phone VARCHAR(32) NOT NULL,
  primary_crop VARCHAR(64) NOT NULL,
  consent BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS farms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  farmer_id UUID REFERENCES farmers(id) ON DELETE CASCADE,
  name VARCHAR(120) NOT NULL,
  country_code CHAR(2) NOT NULL DEFAULT 'ZW',
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  hectares DOUBLE PRECISION NOT NULL DEFAULT 1.0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS farm_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  farmer_id UUID NOT NULL REFERENCES farmers(id) ON DELETE CASCADE,
  country CHAR(2) NOT NULL DEFAULT 'ZW',
  crop VARCHAR(64) NOT NULL,
  hectares DOUBLE PRECISION NOT NULL,
  planting_date DATE NOT NULL,
  fertilizer_kg DOUBLE PRECISION NOT NULL DEFAULT 0,
  harvest_kg DOUBLE PRECISION NOT NULL,
  prev_hash VARCHAR(64) NOT NULL,
  block_hash VARCHAR(64) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Seed Zimbabwe (Home Tier) Demo Data
INSERT INTO farmers (id, country_code, language, phone, primary_crop, consent)
VALUES ('00000000-0000-4000-8000-000000000001', 'ZW', 'sn', '0771234567', 'maize', TRUE)
ON CONFLICT (id) DO NOTHING;

INSERT INTO farms (id, farmer_id, name, country_code, latitude, longitude, hectares)
VALUES ('00000000-0000-4000-8000-000000000010', '00000000-0000-4000-8000-000000000001', 'Mbare Plot A', 'ZW', -17.8594, 31.0445, 1.5)
ON CONFLICT (id) DO NOTHING;
