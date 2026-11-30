ALTER TABLE notifications
    ADD COLUMN occurred_at DATETIME(6) NULL;

UPDATE notifications
SET occurred_at = created_at;

UPDATE notifications
SET occurred_at = LEAST(
    created_at,
    TIMESTAMPADD(
        MICROSECOND,
        CAST(CONV(LEFT(HEX(event_id), 12), 16, 10) AS UNSIGNED) * 1000,
        TIMESTAMP('1970-01-01 00:00:00')
    )
)
WHERE SUBSTRING(HEX(event_id), 13, 1) = '7';

ALTER TABLE notifications
    MODIFY COLUMN occurred_at DATETIME(6) NOT NULL DEFAULT (UTC_TIMESTAMP(6));
