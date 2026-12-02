ALTER TABLE problem_revisions
    ADD COLUMN reference_dialect VARCHAR(16) NULL,
    ADD COLUMN supported_dialects VARCHAR(64) NULL;
