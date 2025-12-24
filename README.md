# Library Bot System

## Setup & Run

1.  **Backend**:
    ```bash
    cd server
    node seed.js # (Resets DB)
    npm start
    ```
    *Server runs on port 3000*

2.  **Frontend**:
    ```bash
    cd client
    npm run dev
    ```
    *Client runs on http://localhost:5173*

## Credentials

- **Admin Login**:
    - Username: `admin`
    - Password: `admin123`

- **Student Login**:
    - Select "Student" tab.
    - Roll Number: `101` or `102`

## Admin Upload Format

When in Admin Dashboard, use this JSON format to upload books:

```json
[
  {
    "title": "React for Beginners",
    "author": "Jane Doe",
    "is_paid": false,
    "download_link": "https://example.com/book.pdf",
    "category": "Technology"
  },
  {
    "title": "Advanced Physics",
    "author": "Dr. Smith",
    "is_paid": true,
    "category": "Science"
  }
]
```

## Features

- **Bot Avatar**: Animates based on emotions (Happy, Thinking, Sad, etc.).
- **Search**: Type "search [topic]" to find books.
- **Offline/Paid Control**: Paid books don't show download links.
