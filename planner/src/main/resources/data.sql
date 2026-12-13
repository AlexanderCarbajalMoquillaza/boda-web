-- Migration: Add checked_in column to guest_group and guest if not exists
-- This runs on every startup safely via IF NOT EXISTS

ALTER TABLE guest_group
  ADD COLUMN IF NOT EXISTS checked_in BOOLEAN NOT NULL DEFAULT FALSE;

ALTER TABLE guest
  ADD COLUMN IF NOT EXISTS checked_in BOOLEAN NOT NULL DEFAULT FALSE;

ALTER TABLE wedding
  ADD COLUMN IF NOT EXISTS notification_email VARCHAR(255);

ALTER TABLE wedding
  ADD COLUMN IF NOT EXISTS door_access_key VARCHAR(64);

UPDATE wedding
  SET door_access_key = SUBSTRING(MD5(RANDOM()::TEXT), 1, 16)
  WHERE door_access_key IS NULL OR door_access_key = '';

-- La cita bíblica puede ser larga (p. ej. un versículo completo): 120 -> 255 caracteres.
-- Ampliar un VARCHAR es seguro y no borra datos; Hibernate (ddl-auto=update) no lo hace solo.
ALTER TABLE wedding
  ALTER COLUMN welcome_citation TYPE VARCHAR(255);
