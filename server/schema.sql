CREATE DATABASE IF NOT EXISTS library_bot;
USE library_bot;

CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('admin', 'student') DEFAULT 'student',
    roll_number VARCHAR(20) UNIQUE, -- Only for students
    name VARCHAR(100)
);

CREATE TABLE IF NOT EXISTS books (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    author VARCHAR(255),
    is_paid BOOLEAN DEFAULT FALSE,
    download_link VARCHAR(500), -- Null if paid/offline only
    category VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS chat_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    message TEXT,
    bot_response TEXT,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Default Admin (Change password in production)
INSERT IGNORE INTO users (username, password, role, name) VALUES ('admin', 'admin123', 'admin', 'Library Admin');

-- Sample Students
INSERT IGNORE INTO users (username, password, role, roll_number, name) VALUES ('student1', 'pass123', 'student', '101', 'John Doe');
INSERT IGNORE INTO users (username, password, role, roll_number, name) VALUES ('student2', 'pass123', 'student', '102', 'Jane Smith');

-- Sample Books
INSERT IGNORE INTO books (title, author, is_paid, download_link, category) VALUES 
('Introduction to React', 'Facebook', FALSE, 'https://example.com/react-book.pdf', 'Programming'),
('Advanced MySQL', 'Oracle', TRUE, NULL, 'Database'),
('Data Structures', 'Cormen', TRUE, NULL, 'Computer Science'),
('Free History eBook', 'Public Domain', FALSE, 'https://example.com/history.pdf', 'History');
