
const db = require('./db');
const dotenv = require('dotenv');
dotenv.config();

async function setup() {
    try {
        const sql = `
            CREATE TABLE IF NOT EXISTS user_activity (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT,
                book_id INT NULL,
                action VARCHAR(50),
                details TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `;
        await db.execute(sql);
        console.log("Analytics table created successfully.");
        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

setup();
