import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import BotAvatar from './BotAvatar';
import { motion, AnimatePresence } from 'framer-motion';

const Chat = () => {
    const [messages, setMessages] = useState([
        { id: 1, text: "Hi! I'm your Library Assistant. How can I help you today?", sender: 'bot' }
    ]);
    const [input, setInput] = useState('');
    const [emotion, setEmotion] = useState('happy'); // happy, sad, worry, thinking, thank you
    const [user, setUser] = useState(null);
    const messagesEndRef = useRef(null);
    const navigate = useNavigate();

    const logAction = async (action, bookId = null, details = '') => {
        try {
            if (!user) return;
            await axios.post('http://localhost:3000/api/analytics/log', {
                user_id: user.id,
                book_id: bookId,
                action: action,
                details: details
            });
        } catch (err) {
            console.error("Log failed", err);
        }
    };


    const [books, setBooks] = useState([]);
    const [showBooks, setShowBooks] = useState(false);
    const [selectedBook, setSelectedBook] = useState(null);
    const [suggestions, setSuggestions] = useState([]);

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (!storedUser) navigate('/');
        setUser(JSON.parse(storedUser));

        // Fetch books initially
        axios.get('http://localhost:3000/api/books/search?query=')
            .then(res => setBooks(res.data))
            .catch(err => console.error(err));
    }, []);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const processMessage = async (text) => {
        const lower = text.toLowerCase();
        let responseText = "";
        let newEmotion = "neutral";
        let isSearch = false;

        // Logic for response and emotion
        if (lower.includes('hello') || lower.includes('hi') || lower.includes('hey')) {
            responseText = `Hello ${user?.name || 'student'}! Welcome back to the library. Check the sidebar for available books!`;
            newEmotion = "happy";
        } else if (lower.includes('thank')) {
            responseText = "You're welcome! Happy reading! 📚";
            newEmotion = "thankyou";
        } else if (lower.includes('bye')) {
            responseText = "Goodbye! See you see soon.";
            newEmotion = "sad";
        } else if (lower.includes('help')) {
            responseText = "I can help you find books. Just type 'search [topic]' or browse the list on the right.";
            newEmotion = "worry"; // Concerned to help
        } else if (lower.includes('search') || lower.includes('find') || lower.includes('book')) {
            // Extract query
            const query = text.replace(/search|find|book|books/gi, '').trim();
            if (query.length < 2) {
                responseText = "I've listed all books on the right, but you can also tell me what specific topic you want.";
                newEmotion = "thinking";
                setShowBooks(true);
            } else {
                isSearch = true;
                newEmotion = "thinking";
                setEmotion(newEmotion);
                // Add user message first
                const userMsg = { id: Date.now(), text: text, sender: 'user' };
                setMessages(prev => [...prev, userMsg]);
                setInput('');

                // Fetch
                try {
                    const res = await axios.get(`http://localhost:3000/api/books/search?query=${query}`);
                    const foundBooks = res.data;

                    if (foundBooks.length > 0) {
                        const bookList = foundBooks.map(b =>
                            `• ${b.title} by ${b.author} (${b.is_paid ? 'Offline Only 🏢' : `[Download E-Book](${b.download_link}) ⬇️`})`
                        ).join('\n');
                        responseText = `Here is what I found:\n${bookList}`;
                        newEmotion = "happy";
                    } else {
                        responseText = "Sorry, I couldn't find any books matching that.";
                        newEmotion = "sad";
                    }
                } catch (err) {
                    responseText = "I had trouble checking the library database.";
                    newEmotion = "worry";
                }

                // Add bot response
                setMessages(prev => [...prev, { id: Date.now() + 1, text: responseText, sender: 'bot' }]);
                setEmotion(newEmotion);
                return; // Early return as we handled state updates
            }
        } else {
            responseText = "I'm not sure I understand. Try asking for a book search!";
            newEmotion = "thinking";
        }

        setEmotion(newEmotion);
        const userMsg = { id: Date.now(), text: text, sender: 'user' };
        const botMsg = { id: Date.now() + 1, text: responseText, sender: 'bot' };
        setMessages(prev => [...prev, userMsg, botMsg]);
        setInput('');
    };

    const handleSend = (e) => {
        e.preventDefault();
        if (!input.trim()) return;
        processMessage(input);
    };

    // Render markdown-like links
    const renderText = (text) => {
        const parts = text.split('\n');
        return parts.map((part, i) => {
            // Simple regex for [Text](Url)
            const linkMatch = part.match(/\[(.*?)\]\((.*?)\)/);
            if (linkMatch) {
                const pre = part.substring(0, linkMatch.index);
                const post = part.substring(linkMatch.index + linkMatch[0].length);
                return (
                    <div key={i} className="mb-1">
                        {pre}
                        <a href={linkMatch[2]} target="_blank" rel="noreferrer" className="text-pink-400 hover:underline font-bold">
                            {linkMatch[1]}
                        </a>
                        {post}
                    </div>
                );
            }
            return <div key={i} className="mb-1">{part}</div>;
        });
    };

    return (
        <div className="container h-screen flex flex-col items-center pt-8">
            {/* Main Chat Area */}
            <div className="w-full max-w-2xl flex flex-col h-full pb-4">
                <div className="flex justify-center">
                    <BotAvatar emotion={emotion} />
                </div>

                <div className="glass-card flex-1 flex flex-col mb-4 overflow-hidden relative">
                    <div className="absolute top-0 left-0 right-0 h-12 bg-gradient-to-b from-[var(--glass)] to-transparent z-10 pointer-events-none"></div>

                    <div className="flex-1 overflow-y-auto p-4 space-y-4">
                        <AnimatePresence>
                            {messages.map((msg) => (
                                <motion.div
                                    key={msg.id}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                                >
                                    <div
                                        className={`max-w-[80%] p-3 rounded-2xl ${msg.sender === 'user'
                                            ? 'bg-blue-600 rounded-br-none'
                                            : 'bg-white/10 rounded-bl-none border border-white/10'
                                            }`}
                                    >
                                        {renderText(msg.text)}
                                    </div>
                                </motion.div>
                            ))}
                            <div ref={messagesEndRef} />
                        </AnimatePresence>
                    </div>
                </div>

                <form onSubmit={handleSend} className="w-full flex gap-2 relative">
                    {/* Suggestions Dropdown */}
                    {suggestions.length > 0 && (
                        <div className="absolute bottom-full left-0 w-full mb-2 glass-card p-2 max-h-48 overflow-y-auto z-20 bg-[#0f172a] border border-gray-700">
                            {suggestions.map((s) => (
                                <div
                                    key={s.id}
                                    className="p-2 hover:bg-white/10 cursor-pointer rounded text-sm text-gray-300 flex justify-between"
                                    onClick={() => {
                                        setSelectedBook(s);
                                        setSuggestions([]);
                                        setInput('');
                                    }}
                                >
                                    <span className="font-bold text-cyan-400">{s.title}</span>
                                    <span className="text-gray-500 text-xs">{s.author}</span>
                                </div>
                            ))}
                        </div>
                    )}

                    <input
                        className="input-field mb-0"
                        value={input}
                        onChange={async (e) => {
                            const val = e.target.value;
                            setInput(val);
                            if (val.length > 0) {
                                try {
                                    // Fetch matches from server directly to get latest uploads
                                    const res = await axios.get(`http://localhost:3000/api/books/search?query=${val}`);
                                    setSuggestions(res.data.slice(0, 5));
                                } catch (err) {
                                    console.error(err);
                                }
                            } else {
                                setSuggestions([]);
                            }
                        }}
                        placeholder="Type a message or search for a book..."
                    />
                    <button type="submit" className="btn px-8">Send</button>
                </form>
            </div>

            {/* Modal for Download/Read */}
            <AnimatePresence>
                {selectedBook && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
                    >
                        <motion.div
                            initial={{ scale: 0.9, y: 20 }}
                            animate={{
                                scale: 1,
                                y: 0,
                                width: selectedBook.maximized ? '100vw' : undefined,
                                height: selectedBook.maximized ? '100vh' : undefined,
                                borderRadius: selectedBook.maximized ? 0 : '1rem'
                            }}
                            className={`glass-card w-full ${selectedBook.reading ? (selectedBook.maximized ? 'fixed inset-0 m-0 z-[60]' : 'max-w-4xl h-[80vh]') : 'max-w-sm'} p-6 text-center shadow-2xl border-white/20 bg-[#1e293b] transition-all duration-500`}
                        >
                            <div className="flex justify-between items-start mb-4">
                                <h3 className="text-2xl font-bold text-white text-left">{selectedBook.title}</h3>
                                <div className="flex items-center gap-2">
                                    {selectedBook.reading && (
                                        <button
                                            onClick={() => setSelectedBook(prev => ({ ...prev, maximized: !prev.maximized }))}
                                            className="text-gray-400 hover:text-white p-1"
                                            title={selectedBook.maximized ? "Minimize" : "Maximize"}
                                        >
                                            {selectedBook.maximized ? (
                                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3" /></svg>
                                            ) : (
                                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" /></svg>
                                            )}
                                        </button>
                                    )}
                                    <button
                                        onClick={() => setSelectedBook(null)}
                                        className="text-gray-400 hover:text-white p-1"
                                    >
                                        ✕
                                    </button>
                                </div>
                            </div>

                            {!selectedBook.reading ? (
                                <>
                                    <p className="text-gray-400 text-sm mb-6 uppercase tracking-wider">{selectedBook.author}</p>

                                    <div className="mb-8">
                                        {selectedBook.is_paid ? (
                                            <p className="text-yellow-400 font-semibold bg-yellow-400/10 p-3 rounded">
                                                This book is Offline Only. <br /> Please visit the library.
                                            </p>
                                        ) : (
                                            <p className="text-gray-300">
                                                Choose how you want to access this book.
                                            </p>
                                        )}
                                    </div>

                                    <div className="flex justify-center gap-4 flex-wrap">
                                        {!selectedBook.is_paid && (
                                            <>
                                                <button
                                                    onClick={() => {
                                                        logAction('read', selectedBook.id);
                                                        setSelectedBook({ ...selectedBook, reading: true, maximized: false });
                                                    }}
                                                    className="px-6 py-2 rounded-lg bg-blue-600 text-white font-bold hover:bg-blue-500 transition shadow-lg shadow-blue-500/30"
                                                >
                                                    Read Online
                                                </button>
                                                <a
                                                    href={selectedBook.download_link}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    onClick={() => logAction('download', selectedBook.id)}
                                                    className="px-6 py-2 rounded-lg bg-gray-700 text-gray-300 hover:bg-gray-600 transition"
                                                >
                                                    Download
                                                </a>
                                            </>
                                        )}
                                        {selectedBook.is_paid && (
                                            <button
                                                onClick={() => setSelectedBook(null)}
                                                className="px-6 py-2 rounded-lg bg-gray-700 text-gray-300 hover:bg-gray-600 transition"
                                            >
                                                Close
                                            </button>
                                        )}
                                    </div>
                                </>
                            ) : (
                                <div className="h-full flex flex-col">
                                    <iframe
                                        src={selectedBook.download_link}
                                        className="w-full flex-1 rounded bg-white"
                                        title="PDF Viewer"
                                    />
                                    <div className="mt-4 flex justify-end">
                                        <button
                                            onClick={() => setSelectedBook({ ...selectedBook, reading: false, maximized: false })}
                                            className="px-4 py-2 text-sm text-gray-400 hover:text-white"
                                        >
                                            Back to Info
                                        </button>
                                    </div>
                                </div>
                            )}
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Book List Sidebar Removed as per request */}
        </div>
    );
};

export default Chat;
