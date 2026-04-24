-- Update users table
ALTER TABLE users ADD COLUMN email VARCHAR(255);

-- Provide fallback for existing users so we can safely add UNIQUE constraint if needed
UPDATE users SET email = CONCAT(username, '@canteen.local') WHERE email IS NULL;

ALTER TABLE users ADD CONSTRAINT uk_users_email UNIQUE (email);

-- Update vouchers table
ALTER TABLE vouchers ADD COLUMN professor_name VARCHAR(255);
ALTER TABLE vouchers ADD COLUMN professor_email VARCHAR(255);
ALTER TABLE vouchers ADD COLUMN meal_type VARCHAR(50);
ALTER TABLE vouchers ADD COLUMN start_time TIMESTAMP;
ALTER TABLE vouchers ADD COLUMN end_time TIMESTAMP;
ALTER TABLE vouchers ADD COLUMN qr_code TEXT;

-- For existing vouchers we can leave these fields as NULL or update bounds generically.
