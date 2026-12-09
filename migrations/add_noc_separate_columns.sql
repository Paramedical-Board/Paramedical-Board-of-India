-- ============================================================
-- Registration Certificate and NOC are now issued SEPARATELY
-- Run this once in the Supabase Dashboard -> SQL Editor
-- (after add_registration_certificate_columns.sql).
--
--   Registration Certificate -> reg_cert_suffix / reg_cert_issued_at  (unchanged)
--   NOC                      -> noc_suffix / noc_issued_at            (new, independent)
--   Hindi text printed on the registration certificate -> reg_cert_hindi (jsonb, optional)
--       { name, father, address, course, institution }
-- ============================================================

ALTER TABLE student_registrations
  ADD COLUMN IF NOT EXISTS noc_suffix text,
  ADD COLUMN IF NOT EXISTS noc_issued_at timestamptz,
  ADD COLUMN IF NOT EXISTS reg_cert_hindi jsonb;

-- Students who could already download the NOC keep it (it used to follow the registration number).
-- The admin can now withdraw either document on its own from the application page.
UPDATE student_registrations
   SET noc_suffix = reg_cert_suffix,
       noc_issued_at = reg_cert_issued_at
 WHERE noc_suffix IS NULL
   AND reg_cert_suffix IS NOT NULL;

-- Each NOC number can be used for one student only (case-insensitive).
CREATE UNIQUE INDEX IF NOT EXISTS uq_sr_noc_suffix
  ON student_registrations (lower(noc_suffix))
  WHERE noc_suffix IS NOT NULL;
