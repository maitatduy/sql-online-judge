CREATE INDEX idx_notifications_user_id_occurred_at_id ON notifications (user_id, occurred_at, id);

DROP INDEX idx_notifications_user_id_id ON notifications;
