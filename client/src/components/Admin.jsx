import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import {
    LayoutDashboard,
    BookOpen,
    Users,
    Upload,
    LogOut,
    Search,
    Plus,
    FileText,
    Link as LinkIcon,
    Download,
    TrendingUp
} from 'lucide-react';

const Admin = () => {
    const [jsonInput, setJsonInput] = useState('');
    const [message, setMessage] = useState('');
    const [bookList, setBookList] = useState([]);
    const [studentList, setStudentList] = useState([]);
    const [analytics, setAnalytics] = useState(null);
    const navigate = useNavigate();

    const fetchBooks = async () => {
        try {
            const res = await axios.get('http://localhost:3000/api/books/search?query=');
            setBookList(res.data);
        } catch (err) {
            console.error("Failed to fetch books", err);
        }
    };

    const fetchStudents = async (query = '') => {
        try {
            const res = await axios.get(`http://localhost:3000/api/admin/students?query=${query}`);
            setStudentList(res.data);
        } catch (err) {
            console.error("Failed to fetch students", err);
        }
    };

    const fetchAnalytics = async () => {
        try {
            const res = await axios.get('http://localhost:3000/api/admin/analytics');
            setAnalytics(res.data);
        } catch (err) {
            console.error("Analytics fetch failed", err);
        }
    };

    useEffect(() => {
        fetchBooks();
        fetchStudents();
        fetchAnalytics();
    }, []);

    const handleUpload = async () => {
        try {
            const parsed = JSON.parse(jsonInput);
            const res = await axios.post('http://localhost:3000/api/admin/upload-books', { books: parsed });
            if (res.data.success) {
                setMessage('✅ Upload successful!');
                setJsonInput('');
            }
        } catch (err) {
            if (err instanceof SyntaxError) {
                setMessage('❌ Invalid JSON format.');
            } else {
                setMessage('❌ Upload failed: ' + (err.response?.data?.message || err.message));
            }
        }
    };

    return (
        <div className="container min-h-screen pt-8 pb-12">
            <div className="flex justify-between items-center mb-8">
                <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-500">Admin Dashboard</h2>
                <button onClick={() => navigate('/')} className="text-sm text-gray-400 hover:text-white">Logout</button>
            </div>

            {/* Analytics Section */}
            {analytics && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                    {/* Summary Cards */}
                    <div className="glass-card p-4 text-center border-l-4 border-blue-500">
                        <h4 className="text-gray-400 text-sm uppercase font-bold tracking-wider">Total Downloads</h4>
                        <p className="text-3xl font-bold text-white mt-2">{analytics.summary.downloads}</p>
                    </div>
                    <div className="glass-card p-4 text-center border-l-4 border-green-500">
                        <h4 className="text-gray-400 text-sm uppercase font-bold tracking-wider">Total Reads</h4>
                        <p className="text-3xl font-bold text-white mt-2">{analytics.summary.reads}</p>
                    </div>
                    <div className="glass-card p-4 text-center border-l-4 border-yellow-500">
                        <h4 className="text-gray-400 text-sm uppercase font-bold tracking-wider">Active Users</h4>
                        <p className="text-3xl font-bold text-white mt-2">{analytics.summary.visitors}</p>
                    </div>
                    <div className="glass-card p-4 text-center border-l-4 border-purple-500">
                        <h4 className="text-gray-400 text-sm uppercase font-bold tracking-wider">Total Books</h4>
                        <p className="text-3xl font-bold text-white mt-2">{bookList.length}</p>
                    </div>

                    {/* Chart: Activity Trends */}
                    <div className="glass-card p-6 col-span-1 md:col-span-2 lg:col-span-3 min-h-[350px]">
                        <h4 className="text-lg font-bold mb-6 text-white border-b border-white/10 pb-2">Activity Trends (Last 7 Days)</h4>
                        <div className="h-[250px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={analytics.dailyStats}>
                                    <XAxis dataKey="date" stroke="#94a3b8" tick={{ fill: '#94a3b8' }} />
                                    <YAxis stroke="#94a3b8" tick={{ fill: '#94a3b8' }} />
                                    <Tooltip
                                        contentStyle={{ backgroundColor: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                                        itemStyle={{ color: '#fff' }}
                                    />
                                    <Legend />
                                    <Bar dataKey="downloads" fill="#3b82f6" name="Downloads" radius={[4, 4, 0, 0]} />
                                    <Bar dataKey="reads" fill="#10b981" name="Reads" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* List: Top 5 Books */}
                    <div className="glass-card p-6 col-span-1 min-h-[350px]">
                        <h4 className="text-lg font-bold mb-6 text-white border-b border-white/10 pb-2">Popular Books</h4>
                        <ul className="space-y-4">
                            {analytics.topBooks.map((b, i) => (
                                <li key={i} className="flex justify-between items-center text-sm">
                                    <div className="flex items-center gap-3 overflow-hidden">
                                        <span className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs ${i === 0 ? 'bg-yellow-500 text-black' : 'bg-gray-700 text-white'}`}>
                                            {i + 1}
                                        </span>
                                        <span className="truncate text-gray-300" title={b.title}>{b.title}</span>
                                    </div>
                                    <span className="font-bold text-cyan-400 text-xs px-2 py-1 bg-cyan-400/10 rounded">{b.count} Actions</span>
                                </li>
                            ))}
                            {analytics.topBooks.length === 0 && <p className="text-gray-500 text-center py-4">No data yet.</p>}
                        </ul>
                    </div>

                    {/* List: Top Students */}
                    <div className="glass-card p-6 col-span-1 md:col-span-2 min-h-[200px]">
                        <h4 className="text-lg font-bold mb-4 text-white border-b border-white/10 pb-2">Top Active Students</h4>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm text-gray-400">
                                <thead className="bg-white/5 uppercase text-xs">
                                    <tr>
                                        <th className="p-3 rounded-tl-lg">Rank</th>
                                        <th className="p-3">Name</th>
                                        <th className="p-3">Roll No</th>
                                        <th className="p-3 rounded-tr-lg">Total Activity</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {analytics.topStudents.map((s, i) => (
                                        <tr key={i} className="border-b border-white/5 hover:bg-white/5 transition">
                                            <td className="p-3 text-white font-mono">#{i + 1}</td>
                                            <td className="p-3 text-white font-bold">{s.name}</td>
                                            <td className="p-3">{s.roll_number}</td>
                                            <td className="p-3">
                                                <div className="w-full bg-gray-700 rounded-full h-2.5 max-w-[100px]">
                                                    <div className="bg-purple-600 h-2.5 rounded-full" style={{ width: `${Math.min(s.activity_count * 10, 100)}%` }}></div>
                                                </div>
                                                <span className="text-xs text-gray-500 mt-1 inline-block">{s.activity_count} actions</span>
                                            </td>
                                        </tr>
                                    ))}
                                    {analytics.topStudents.length === 0 && <tr><td colSpan="4" className="p-6 text-center text-gray-500">No student activity recorded yet.</td></tr>}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Info Card */}
                    <div className="glass-card p-6 col-span-1 md:col-span-2 flex items-center justify-center bg-gradient-to-br from-indigo-900/50 to-purple-900/50">
                        <div className="text-center">
                            <h4 className="text-xl font-bold text-white mb-2">Data Insights</h4>
                            <p className="text-gray-300 text-sm px-4">
                                Use these analytics to understand which books are most popular and identify your most engaged students.
                                <br /><br />
                                <strong>Tip:</strong> Encourage reading by recommending the top books!
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* Actions & Data Wrapper */}
            <div className="space-y-8">

                {/* 1. Action Grid (Add Forms) */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Add Book Card */}
                    <div className="glass-card p-8">
                        <div className="flex items-center gap-3 mb-6 border-b border-white/10 pb-4">
                            <BookOpen className="w-6 h-6 text-pink-400" />
                            <h3 className="text-xl font-bold text-white">Add New Book</h3>
                        </div>

                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs text-gray-400 font-bold uppercase mb-1 block">Title</label>
                                    <div className="relative">
                                        <FileText className="w-4 h-4 absolute left-3 top-3 text-gray-500" />
                                        <input id="book-title" className="input-field pl-10" placeholder="Book Title" />
                                    </div>
                                </div>
                                <div>
                                    <label className="text-xs text-gray-400 font-bold uppercase mb-1 block">Author</label>
                                    <div className="relative">
                                        <Users className="w-4 h-4 absolute left-3 top-3 text-gray-500" />
                                        <input id="book-author" className="input-field pl-10" placeholder="Author Name" />
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs text-gray-400 font-bold uppercase mb-1 block">Category</label>
                                    <div className="relative">
                                        <BookOpen className="w-4 h-4 absolute left-3 top-3 text-gray-500" />
                                        <input id="book-category" className="input-field pl-10" placeholder="e.g. Science" />
                                    </div>
                                </div>
                                <div className="flex items-end">
                                    <label className="flex items-center gap-3 cursor-pointer bg-white/5 hover:bg-white/10 p-3 rounded-xl border border-white/10 w-full transition-colors">
                                        <input type="checkbox" id="book-paid" className="w-5 h-5 accent-pink-500 rounded" />
                                        <span className="text-sm text-gray-300 font-medium">Mark as Offline Only</span>
                                    </label>
                                </div>
                            </div>

                            <div className="pt-2">
                                <label className="text-xs text-gray-400 font-bold uppercase mb-2 block">Upload Content</label>
                                <div className="grid grid-cols-1 gap-4">
                                    <div className="relative group">
                                        <input id="book-file" type="file" accept=".pdf" className="hidden"
                                            onChange={(e) => {
                                                const fileName = e.target.files[0]?.name;
                                                document.getElementById('file-label').innerText = fileName || "Click to upload PDF file";
                                                document.getElementById('upload-icon').classList.add('text-indigo-400');
                                            }}
                                        />
                                        <label htmlFor="book-file" className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-600 rounded-2xl cursor-pointer hover:border-indigo-500 hover:bg-indigo-500/10 transition-all">
                                            <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                                <Upload id="upload-icon" className="w-8 h-8 mb-3 text-gray-400 group-hover:text-indigo-400 transition-colors" />
                                                <p id="file-label" className="mb-2 text-sm text-gray-400"><span className="font-semibold text-white">Click to upload PDF</span></p>
                                                <p className="text-xs text-gray-500">PDF (MAX. 10MB)</p>
                                            </div>
                                        </label>
                                    </div>

                                    <div className="relative">
                                        <div className="absolute inset-0 flex items-center">
                                            <div className="w-full border-t border-gray-700"></div>
                                        </div>
                                        <div className="relative flex justify-center text-xs uppercase">
                                            <span className="bg-[#1e293b] px-2 text-gray-500">Or use link</span>
                                        </div>
                                    </div>

                                    <div className="relative">
                                        <LinkIcon className="w-4 h-4 absolute left-3 top-3 text-gray-500" />
                                        <input id="book-link" className="input-field pl-10" placeholder="External Download URL" />
                                    </div>
                                </div>
                            </div>

                            <div className="flex justify-between items-center pt-4">
                                <p className="text-sm font-semibold text-green-400">{message}</p>
                                <button
                                    className="btn px-6 py-2.5"
                                    onClick={async () => {
                                        const title = document.getElementById('book-title').value;
                                        const author = document.getElementById('book-author').value;
                                        const category = document.getElementById('book-category').value;
                                        const isPaid = document.getElementById('book-paid').checked;
                                        const link = document.getElementById('book-link').value;
                                        const fileInput = document.getElementById('book-file');
                                        const file = fileInput.files[0];

                                        if (!title) return setMessage('❌ Title is required');

                                        const formData = new FormData();
                                        formData.append('title', title);
                                        formData.append('author', author);
                                        formData.append('category', category);
                                        formData.append('is_paid', isPaid);
                                        formData.append('download_link', link);
                                        if (file) formData.append('pdf', file);

                                        try {
                                            const res = await axios.post('http://localhost:3000/api/admin/add-book-with-file', formData, {
                                                headers: { 'Content-Type': 'multipart/form-data' }
                                            });
                                            if (res.data.success) {
                                                setMessage('✅ Book added successfully!');
                                                fetchBooks();
                                                document.getElementById('book-title').value = '';
                                                document.getElementById('book-author').value = '';
                                                document.getElementById('book-category').value = '';
                                                document.getElementById('book-link').value = '';
                                                document.getElementById('book-paid').checked = false;
                                                fileInput.value = null;
                                                document.getElementById('file-label').innerText = "Click to upload PDF file";
                                            }
                                        } catch (err) {
                                            setMessage('❌ Error: ' + (err.response?.data?.message || err.message));
                                        }
                                    }}
                                >
                                    <Plus className="w-4 h-4" />
                                    <span>Add to Library</span>
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Add Student Card */}
                    <div className="glass-card p-8 h-fit">
                        <div className="flex items-center gap-3 mb-6 border-b border-white/10 pb-4">
                            <Users className="w-6 h-6 text-purple-400" />
                            <h3 className="text-xl font-bold text-white">Add New Student</h3>
                        </div>

                        <div className="space-y-5">
                            <p className="text-sm text-gray-400 leading-relaxed">
                                Register a new student to give them access to the AI Chatbot and Library services.
                            </p>

                            <div>
                                <label className="text-xs text-gray-400 font-bold uppercase mb-1 block">Roll Number</label>
                                <input id="new-roll" className="input-field" placeholder="e.g. 101" />
                            </div>

                            <div>
                                <label className="text-xs text-gray-400 font-bold uppercase mb-1 block">Student Name</label>
                                <input id="new-name" className="input-field" placeholder="Full Name" />
                            </div>

                            <button
                                className="btn w-full justify-center mt-2"
                                onClick={async () => {
                                    const roll = document.getElementById('new-roll').value;
                                    const name = document.getElementById('new-name').value;
                                    if (!roll || !name) return alert('Please fill in all fields');

                                    try {
                                        const res = await axios.post('http://localhost:3000/api/admin/add-student', { roll_number: roll, name });
                                        if (res.data.success) {
                                            alert(res.data.message);
                                            document.getElementById('new-roll').value = '';
                                            document.getElementById('new-name').value = '';
                                            fetchStudents();
                                        }
                                    } catch (err) {
                                        alert('Error: ' + (err.response?.data?.message || err.message));
                                    }
                                }}
                            >
                                <Plus className="w-4 h-4" />
                                <span>Register Student</span>
                            </button>
                        </div>
                    </div>
                </div>

                {/* 2. Database Grid (Lists) */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Student List */}
                    <div className="glass-card p-8">
                        <div className="flex justify-between items-center mb-6 border-b border-white/10 pb-4">
                            <div className="flex items-center gap-3">
                                <Users className="w-6 h-6 text-purple-400" />
                                <h3 className="text-xl font-bold text-white">Student Database</h3>
                            </div>
                            <div className="relative">
                                <Search className="w-4 h-4 absolute left-3 top-2 text-gray-400" />
                                <input
                                    className="input-field w-48 py-1.5 pl-9 text-sm mb-0 bg-black/20 focus:bg-black/40"
                                    placeholder="Search..."
                                    onChange={(e) => fetchStudents(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="overflow-x-auto max-h-[400px] overflow-y-auto custom-scrollbar rounded-xl border border-white/5 bg-[#0f172a]/50">
                            <table className="w-full text-left text-sm text-gray-400">
                                <thead className="bg-[#1e293b] uppercase sticky top-0 z-10 text-xs font-bold tracking-wider text-gray-300">
                                    <tr>
                                        <th className="p-4">Roll No</th>
                                        <th className="p-4">Name</th>
                                        <th className="p-4 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                    {studentList.map((stu) => (
                                        <tr key={stu.id} className="hover:bg-white/5 transition group">
                                            <td className="p-4 font-mono text-cyan-300">{stu.roll_number}</td>
                                            <td className="p-4 font-bold text-white flex items-center gap-2">
                                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-indigo-500 flex items-center justify-center text-xs text-white">
                                                    {stu.name.charAt(0)}
                                                </div>
                                                {stu.name}
                                            </td>
                                            <td className="p-4 text-right">
                                                <button className="text-gray-500 hover:text-red-400 transition opacity-0 group-hover:opacity-100" title="Revoke Access">
                                                    <LogOut className="w-4 h-4" />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                    {studentList.length === 0 && (
                                        <tr><td colSpan="3" className="p-8 text-center text-gray-500 italic">No students found.</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Book List */}
                    <div className="glass-card p-8">
                        <div className="flex justify-between items-center mb-6 border-b border-white/10 pb-4">
                            <div className="flex items-center gap-3">
                                <BookOpen className="w-6 h-6 text-blue-400" />
                                <h3 className="text-xl font-bold text-white">Library Collection</h3>
                            </div>
                            <button
                                onClick={() => fetchBooks()}
                                className="bg-white/5 hover:bg-white/10 text-white rounded-lg p-2 transition-colors"
                                title="Refresh List"
                            >
                                <TrendingUp className="w-4 h-4" />
                            </button>
                        </div>

                        <div className="overflow-x-auto max-h-[400px] overflow-y-auto custom-scrollbar rounded-xl border border-white/5 bg-[#0f172a]/50">
                            <table className="w-full text-left text-sm text-gray-400">
                                <thead className="bg-[#1e293b] uppercase sticky top-0 z-10 text-xs font-bold tracking-wider text-gray-300">
                                    <tr>
                                        <th className="p-4">Book Info</th>
                                        <th className="p-4">Type</th>
                                        <th className="p-4 text-right">Access</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                    {bookList.map((book) => (
                                        <tr key={book.id} className="hover:bg-white/5 transition group">
                                            <td className="p-4">
                                                <div className="font-bold text-white text-base mb-0.5">{book.title}</div>
                                                <div className="text-xs text-gray-500 flex items-center gap-2">
                                                    <span>by {book.author}</span>
                                                    <span className="w-1 h-1 rounded-full bg-gray-600"></span>
                                                    <span className="text-indigo-400">{book.category}</span>
                                                </div>
                                            </td>
                                            <td className="p-4">
                                                {book.is_paid
                                                    ? <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-400/10 text-red-400 border border-red-400/20">
                                                        <LogOut className="w-3 h-3" /> OFFLINE
                                                    </span>
                                                    : <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-400/10 text-emerald-400 border border-emerald-400/20">
                                                        <BookOpen className="w-3 h-3" /> FREE PDF
                                                    </span>
                                                }
                                            </td>
                                            <td className="p-4 text-right">
                                                {book.download_link ? (
                                                    <a
                                                        href={book.download_link}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-blue-500/10 text-blue-400 hover:bg-blue-500 hover:text-white transition-all"
                                                        title="View Document"
                                                    >
                                                        <LinkIcon className="w-4 h-4" />
                                                    </a>
                                                ) : (
                                                    <span className="text-gray-600">-</span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                    {bookList.length === 0 && (
                                        <tr><td colSpan="3" className="p-8 text-center text-gray-500 italic">No books in library.</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

