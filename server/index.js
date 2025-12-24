const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const dotenv = require('dotenv');
const db = require('./db');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.json());
// Serve uploaded files statically
app.use('/uploads', express.static('uploads'));

// Multer Storage Configuration
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadDir = 'uploads/';
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir);
        }
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        // Unique filename: timestamp-originalname
        cb(null, Date.now() + '-' + file.originalname);
    }
});
const upload = multer({ storage: storage });

// --- ROUTES ---

// 1. Authentication (Admin Login & Student Roll No Check)
app.post('/api/login', async (req, res) => {
    const { username, password, roll_number, type } = req.body;

    try {
        if (type === 'admin') {
            const [rows] = await db.execute('SELECT * FROM users WHERE username = ? AND role = "admin"', [username]);
            if (rows.length > 0 && rows[0].password === password) { // In real app, use hashing!
                res.json({ success: true, user: rows[0] });
            } else {
                res.status(401).json({ success: false, message: 'Invalid admin credentials' });
            }
        } else if (type === 'student') {
            const [rows] = await db.execute('SELECT * FROM users WHERE roll_number = ?', [roll_number]);
            if (rows.length > 0) {
                res.json({ success: true, user: rows[0] });
            } else {
                // Determine if we should auto-register or reject. 
                // For this requirement: "authentication done by bot", implies strict check or simple valid roll no.
                // We'll reject if not found, admin must upload.
                res.status(404).json({ success: false, message: 'Student roll number not found. Contact admin.' });
            }
        } else {
            res.status(400).json({ message: 'Invalid login type' });
        }
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// 2. Admin: Upload Data (JSON)
app.post('/api/admin/upload-books', async (req, res) => {
    const { books } = req.body; // Expecting array of book objects
    if (!Array.isArray(books)) {
        return res.status(400).json({ message: 'Invalid format. Expected array of books.' });
    }

    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();
        for (const book of books) {
            await connection.execute(
                'INSERT INTO books (title, author, is_paid, download_link, category) VALUES (?, ?, ?, ?, ?)',
                [book.title, book.author, book.is_paid ? 1 : 0, book.download_link || null, book.category || 'General']
            );
        }
        await connection.commit();
        res.json({ success: true, message: `${books.length} books uploaded successfully.` });
    } catch (err) {
        await connection.rollback();
        console.error(err);
        res.status(500).json({ message: 'Error uploading books' });
    } finally {
        connection.release();
    }
});

// 3. Bot: Search Books
app.get('/api/books/search', async (req, res) => {
    const { query } = req.query;

    try {
        let sql = 'SELECT * FROM books';
        let params = [];

        if (query) {
            sql += ' WHERE title LIKE ? OR author LIKE ? OR category LIKE ?';
            params = [`%${query}%`, `%${query}%`, `%${query}%`];
        } else {
            // Optional: Order by newest if listing all
            sql += ' ORDER BY created_at DESC';
        }

        const [rows] = await db.execute(sql, params);
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Error searching books' });
    }
});

// 5. Admin: Add Student
app.post('/api/admin/add-student', async (req, res) => {
    const { roll_number, name } = req.body;

    if (!roll_number || !name) {
        return res.status(400).json({ message: 'Roll number and name are required' });
    }

    try {
        // Create a default username/password for them or just use roll_number for login
        // For simplicity, we use roll_number as username and a default password
        const defaultPassword = 'pass123';
        const username = `student_${roll_number}`;

        await db.execute(
            'INSERT INTO users (username, password, role, roll_number, name) VALUES (?, ?, ?, ?, ?)',
            [username, defaultPassword, 'student', roll_number, name]
        );
        res.json({ success: true, message: `Student ${name} (${roll_number}) added successfully.` });
    } catch (err) {
        console.error(err);
        if (err.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ message: 'Student with this roll number already exists.' });
        }
        res.status(500).json({ message: 'Error adding student' });
    }
});


// 7. Admin: Search/List Students
app.get('/api/admin/students', async (req, res) => {
    const { query } = req.query;
    try {
        let sql = 'SELECT id, username, roll_number, name, role FROM users WHERE role = "student"';
        let params = [];
        if (query) {
            sql += ' AND (name LIKE ? OR roll_number LIKE ?)';
            params = [`%${query}%`, `%${query}%`];
        }
        const [rows] = await db.execute(sql, params);
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Error fetching students' });
    }
});

// 8. Analytics Endpoints
app.post('/api/analytics/log', async (req, res) => {
    const { user_id, book_id, action, details } = req.body;
    try {
        await db.execute(
            'INSERT INTO user_activity (user_id, book_id, action, details) VALUES (?, ?, ?, ?)',
            [user_id, book_id || null, action, details || '']
        );
        res.json({ success: true });
    } catch (err) {
        console.error("Log error", err);
        res.status(500).json({ error: 'Log failed' });
    }
});

app.get('/api/admin/analytics', async (req, res) => {
    try {
        // Parallel queries for efficiency
        const [totalDownloads] = await db.execute('SELECT COUNT(*) as count FROM user_activity WHERE action="download"');
        const [totalReads] = await db.execute('SELECT COUNT(*) as count FROM user_activity WHERE action="read"');
        const [uniqueVisitors] = await db.execute('SELECT COUNT(DISTINCT user_id) as count FROM user_activity');

        // Top 5 Books
        const [topBooks] = await db.execute(`
            SELECT b.title, COUNT(ua.id) as count 
            FROM user_activity ua
            JOIN books b ON ua.book_id = b.id
            WHERE ua.action IN ('download', 'read')
            GROUP BY ua.book_id, b.title
            ORDER BY count DESC
            LIMIT 5
        `);

        // Top 5 Students
        const [topStudents] = await db.execute(`
            SELECT u.name, u.roll_number, COUNT(ua.id) as activity_count
            FROM user_activity ua
            JOIN users u ON ua.user_id = u.id
            WHERE u.role = 'student'
            GROUP BY ua.user_id, u.name, u.roll_number
            ORDER BY activity_count DESC
            LIMIT 5
        `);

        // Activity Chart Data (Last 7 days)
        const [dailyStats] = await db.execute(`
            SELECT DATE_FORMAT(created_at, '%Y-%m-%d') as date, 
                   SUM(CASE WHEN action = 'download' THEN 1 ELSE 0 END) as downloads,
                   SUM(CASE WHEN action = 'read' THEN 1 ELSE 0 END) as reads
            FROM user_activity 
            WHERE created_at >= NOW() - INTERVAL 7 DAY
            GROUP BY date
            ORDER BY date ASC
        `);

        res.json({
            summary: {
                downloads: totalDownloads[0].count,
                reads: totalReads[0].count,
                visitors: uniqueVisitors[0].count,
            },
            topBooks,
            topStudents,
            dailyStats
        });
    } catch (err) {
        console.error("Analytics fetch error", err);
        res.status(500).json({ error: 'Fetch failed' });
    }
});

// 6. Admin: Add Single Book with File
app.post('/api/admin/add-book-with-file', upload.single('pdf'), async (req, res) => {
    const { title, author, category, is_paid } = req.body;
    let download_link = req.body.download_link; // Could be a URL strings

    // If file uploaded, override download_link with local path
    if (req.file) {
        // Construct full URL
        download_link = `http://localhost:${PORT}/uploads/${req.file.filename}`;
    }

    if (!title) {
        return res.status(400).json({ message: 'Title is required' });
    }

    try {
        await db.execute(
            'INSERT INTO books (title, author, is_paid, download_link, category) VALUES (?, ?, ?, ?, ?)',
            [title, author, is_paid === 'true' ? 1 : 0, download_link || null, category || 'General']
        );
        res.json({ success: true, message: 'Book added successfully with file.' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Error adding book' });
    }
});

// 4. Bot: Simple Chat Logic (or handled purely on frontend, but backend can help logging)
app.post('/api/chat/log', async (req, res) => {
    const { user_id, message, bot_response } = req.body;
    try {
        await db.execute('INSERT INTO chat_logs (user_id, message, bot_response) VALUES (?, ?, ?)', [user_id, message, bot_response]);
        res.json({ success: true });
    } catch (err) {
        console.error(err);
        // Don't block chat if logging fails
        res.status(200).json({ success: false });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
