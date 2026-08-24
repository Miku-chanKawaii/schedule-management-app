ALTER TABLE schedules
ADD COLUMN reminder_type TEXT DEFAULT 'none';

ALTER TABLE schedules
ADD COLUMN reminder_sent BOOLEAN DEFAULT FALSE;
