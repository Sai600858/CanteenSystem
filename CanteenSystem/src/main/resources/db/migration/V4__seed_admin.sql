-- Insert default Admin
-- password is 'admin@123'
INSERT INTO users (username, password_hash, role, email, status, email_verified) 
VALUES ('admin', '$2b$10$IjPM91jBVttTDk1TN95ofesvl7KHS33I6wY7ayLLmHgA9veK60ePu', 'ADMIN', 'sai600858@gmail.com', 'ACTIVE', true);
