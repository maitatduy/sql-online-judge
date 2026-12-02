ALTER TABLE problem_revisions
    ADD COLUMN requires_order BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN compare_column_names BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN float_tolerance DOUBLE NOT NULL DEFAULT 0.000001;

UPDATE problem_revisions r
JOIN problems p ON p.id = r.problem_id
SET r.requires_order = p.requires_order,
    r.compare_column_names = p.compare_column_names,
    r.float_tolerance = p.float_tolerance;
