import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import Logo from '../components/Logo';
import { ArrowRight, Loader2 } from 'lucide-react';

export default function Signup() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { register } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await register(email, password);
            navigate('/chat');
        } catch (err) {
            setError(err.message || 'Failed to create account');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-[var(--bg)] relative overflow-hidden">
            {/* Background Blobs */}
            <motion.div
                className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-[var(--accent-pink)] opacity-[0.05] blur-[120px]"
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 10, repeat: Infinity }}
            />

            <motion.div
                className="w-full max-w-md p-8 relative z-10"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
            >
                <div className="text-center mb-8">
                    <div className="flex justify-center mb-4">
                        <Logo size="large" />
                    </div>
                    <h2 className="font-heading text-3xl font-bold text-[var(--text-strong)]">Create Account</h2>
                    <p className="text-[var(--text-muted)] mt-2">Join FashCo for personalized AI styling</p>
                </div>

                <div className="soft-card p-8 bg-white/50 backdrop-blur-xl border border-white/20 shadow-xl">
                    <form onSubmit={handleSubmit} className="space-y-5">
                        {error && (
                            <div className="p-3 rounded-lg bg-red-50 text-red-500 text-sm font-medium text-center border border-red-100">
                                {error}
                            </div>
                        )}
                        <div>
                            <label className="block text-sm font-medium text-[var(--text-muted)] mb-1.5">Email</label>
                            <input
                                type="email"
                                required
                                className="w-full px-4 py-3 rounded-xl bg-[var(--bg-secondary)] border border-transparent focus:border-[var(--accent)] focus:bg-[var(--surface)] outline-none transition-all text-[var(--text-strong)]"
                                placeholder="name@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-[var(--text-muted)] mb-1.5">Password</label>
                            <input
                                type="password"
                                required
                                className="w-full px-4 py-3 rounded-xl bg-[var(--bg-secondary)] border border-transparent focus:border-[var(--accent)] focus:bg-[var(--surface)] outline-none transition-all text-[var(--text-strong)]"
                                placeholder="Create a password"
                                minLength={6}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-3.5 rounded-xl bg-[var(--accent)] text-white font-medium hover:opacity-90 transition-all flex items-center justify-center gap-2 shadow-lg shadow-violet-500/20 disabled:opacity-70"
                        >
                            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (
                                <>
                                    Create Account <ArrowRight className="w-4 h-4" />
                                </>
                            )}
                        </button>
                    </form>
                </div>

                <p className="text-center mt-8 text-[var(--text-muted)]">
                    Already have an account?{' '}
                    <Link to="/login" className="text-[var(--accent)] font-medium hover:underline">
                        Sign In
                    </Link>
                </p>
            </motion.div>
        </div>
    );
}
