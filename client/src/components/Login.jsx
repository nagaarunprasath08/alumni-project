import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const Login = () => {
    const [role, setRole] = useState('student'); // 'student' or 'admin'
    const [identifier, setIdentifier] = useState(''); // roll_number or username
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        try {
            const payload = role === 'admin'
                ? { type: 'admin', username: identifier, password }
                : { type: 'student', roll_number: identifier };

            const res = await axios.post('http://localhost:3000/api/login', payload);

            if (res.data.success) {
                localStorage.setItem('user', JSON.stringify(res.data.user));
                navigate(role === 'admin' ? '/admin' : '/chat');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Login failed');
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen">
            <div className="glass-card w-full max-w-md">
                <h2 className="text-3xl font-bold mb-6 text-center text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-500">
                    Library Bot Login
                </h2>

                <div className="flex justify-center mb-6 space-x-4">
                    <button
                        className={`px-4 py-2 rounded ${role === 'student' ? 'bg-primary text-white' : 'bg-gray-800 text-gray-400'}`}
                        onClick={() => setRole('student')}
                        style={{ backgroundColor: role === 'student' ? 'var(--primary)' : 'rgba(255,255,255,0.1)' }}
                    >
                        Student
                    </button>
                    <button
                        className={`px-4 py-2 rounded ${role === 'admin' ? 'bg-primary text-white' : 'bg-gray-800 text-gray-400'}`}
                        onClick={() => setRole('admin')}
                        style={{ backgroundColor: role === 'admin' ? 'var(--primary)' : 'rgba(255,255,255,0.1)' }}
                    >
                        Admin
                    </button>
                </div>

                <form onSubmit={handleLogin} className="space-y-4">
                    {role === 'admin' ? (
                        <>
                            <input
                                className="input-field"
                                placeholder="Username"
                                value={identifier}
                                onChange={(e) => setIdentifier(e.target.value)}
                                required
                            />
                            <input
                                className="input-field"
                                type="password"
                                placeholder="Password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </>
                    ) : (
                        <input
                            className="input-field"
                            placeholder="Enter Roll Number"
                            value={identifier}
                            onChange={(e) => setIdentifier(e.target.value)}
                            required
                        />
                    )}

                    {error && <p className="text-red-400 text-sm text-center">{error}</p>}

                    <button type="submit" className="btn w-full">
                        Enter Library
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Login;
