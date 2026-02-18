import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    MessageSquarePlus,
    Send,
    Menu,
    Sparkles,
    ArrowLeft,
    X,
    Paperclip,
    LogOut,
    MessageSquare,
    Ghost,
    History
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import Logo from '../components/Logo';
import ThemeToggle from '../components/ThemeToggle';

export default function ChatDashboard() {
    const navigate = useNavigate();
    const { token, logout } = useAuth(); // user might be null in guest mode

    const [message, setMessage] = useState('');
    const [chatLog, setChatLog] = useState([]);
    const [chats, setChats] = useState([]);
    const [loading, setLoading] = useState(false);
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [pendingImage, setPendingImage] = useState(null);
    const [activeChatId, setActiveChatId] = useState(null);
    const [incognito, setIncognito] = useState(false); // New Incognito State

    const chatEndRef = useRef(null);
    const fileInputRef = useRef(null);

    // Initial Load: Fetch Chats (Only if logged in)
    const fetchChats = async () => {
        if (!token) return;
        try {
            const data = await api.getChats(token);
            setChats(data);
        } catch (err) {
            console.error("Failed to load chats", err);
        }
    };

    // Initial Load: Fetch Chats (Only if logged in)
    useEffect(() => {
        if (token) {
            fetchChats();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [token]);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [chatLog, loading]);

    // Paste event handler
    useEffect(() => {
        const handlePaste = (e) => {
            const items = e.clipboardData.items;
            for (let i = 0; i < items.length; i++) {
                if (items[i].type.indexOf("image") !== -1) {
                    const blob = items[i].getAsFile();
                    const preview = URL.createObjectURL(blob);
                    setPendingImage({ file: blob, preview });
                    e.preventDefault();
                    break;
                }
            }
        };
        window.addEventListener('paste', handlePaste);
        return () => window.removeEventListener('paste', handlePaste);
    }, []);

    const startNewChat = () => {
        setChatLog([]);
        setMessage('');
        setPendingImage(null);
        setActiveChatId(null);
        setSidebarOpen(false);
    };

    const loadChat = (chat) => {
        // Prevent loading history in guest/incognito mode if meant to be hidden? 
        // But if it's in the list, user can click it.
        setActiveChatId(chat.id);
        setChatLog(chat.messages);
        setSidebarOpen(false);
        setIncognito(false); // Disable incognito when loading a saved chat
    };

    const handleImageSelect = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const preview = URL.createObjectURL(file);
        setPendingImage({ file, preview });
        e.target.value = '';
    };

    const removePendingImage = () => {
        if (pendingImage?.preview) URL.revokeObjectURL(pendingImage.preview);
        setPendingImage(null);
    };

    const handleSend = async () => {
        const hasText = message.trim().length > 0;
        const hasImage = pendingImage !== null;
        if (!hasText && !hasImage) return;

        setLoading(true);
        const imageFile = pendingImage?.file || null;
        const currentMessage = message.trim();

        const tempUserMsg = {
            id: Date.now().toString(),
            role: 'user',
            text: currentMessage || (hasImage ? 'Analyze this outfit' : ''),
            image: pendingImage?.preview || null,
        };
        setChatLog(prev => [...prev, tempUserMsg]);

        setMessage('');
        setPendingImage(null);

        try {
            let data;

            if (hasImage) {
                data = await api.sendImageMessage(token, imageFile, currentMessage || '', activeChatId);
            } else {
                data = await api.sendMessage(token, currentMessage, activeChatId);
            }

            if (!activeChatId && data.chat_id) {
                setActiveChatId(data.chat_id);
                // Ideally fetch chats to update sidebar
                fetchChats();
            }

            const botMsg = {
                id: Date.now().toString() + '-bot',
                role: 'bot',
                text: data.response
            };
            setChatLog(prev => [...prev, botMsg]);
        } catch (error) {
            console.error("Chat error", error);
            const errorMsg = {
                id: Date.now().toString() + '-err',
                role: 'bot',
                text: "Sorry, I'm having trouble connecting to the server. Please try again."
            };
            setChatLog(prev => [...prev, errorMsg]);
        } finally {
            setLoading(false);
        }
    };
    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <div className="flex h-[100dvh] overflow-hidden bg-[var(--bg)] transition-colors duration-500 max-w-[1920px] mx-auto shadow-2xl">

            {/* ── LEFT SIDEBAR ── */}
            <motion.div
                className={`w-72 flex-col z-40 ${sidebarOpen ? 'flex absolute left-0 top-0 bottom-0 shadow-2xl' : 'hidden md:flex'}`}
                style={{
                    background: 'var(--bg-secondary)',
                    borderRight: '1px solid var(--border)',
                }}
                initial={{ x: -50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ duration: 0.5, ease: "circOut" }}
            >
                {/* Brand Logo */}
                <div className="p-6 pb-4 flex justify-between items-center">
                    <button onClick={() => navigate('/')} className="block text-left">
                        <Logo />
                    </button>
                    {token && (
                        <button onClick={handleLogout} className="md:hidden text-[var(--accent)]">
                            <LogOut className="w-5 h-5" />
                        </button>
                    )}
                </div>

                {/* New Chat */}
                <div className="px-5 mb-2">
                    <motion.button
                        onClick={startNewChat}
                        className="primary-btn w-full flex items-center justify-center gap-2 py-3 rounded-xl transition-all"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                    >
                        <MessageSquarePlus className="w-4 h-4" />
                        <span className="text-sm font-medium">New Chat</span>
                    </motion.button>
                </div>

                {/* Incognito Toggle - Only for Logged In Users */}
                {token && (
                    <div className="px-5 mb-4">
                        <button
                            onClick={() => setIncognito(!incognito)}
                            className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border transition-all duration-200 text-sm font-medium ${incognito
                                ? 'bg-purple-900/10 border-purple-500 text-purple-600 dark:text-purple-300'
                                : 'border-[var(--border)] text-[var(--text-muted)] hover:bg-[var(--surface)] hover:text-[var(--text-strong)]'
                                }`}
                        >
                            <Ghost className="w-4 h-4" />
                            <span>{incognito ? 'Incognito Active' : 'Incognito Mode'}</span>
                        </button>
                    </div>
                )}

                <div className="px-5 mb-2 flex items-center justify-between text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider opacity-60">
                    <span>History</span>
                    {!token && <span className="text-[10px] bg-gray-200 dark:bg-gray-700 px-1.5 py-0.5 rounded">Guest</span>}
                </div>

                {/* History List */}
                <div className="flex-1 px-3 overflow-y-auto space-y-1">
                    {!token ? (
                        <div className="px-2 py-4 text-center">
                            <p className="text-sm text-[var(--text-muted)] mb-3">Sign in to save your chat history.</p>
                            <button
                                onClick={() => navigate('/login')}
                                className="text-xs font-medium text-[var(--accent)] hover:underline"
                            >
                                Sign In / Sign Up
                            </button>
                        </div>
                    ) : chats.length === 0 ? (
                        <div className="px-2 py-4 text-center text-sm text-[var(--text-muted)] opacity-50">
                            No stored chats yet.
                        </div>
                    ) : (
                        chats.map(chat => (
                            <button
                                key={chat.id}
                                onClick={() => loadChat(chat)}
                                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm transition-all duration-200 truncate ${activeChatId === chat.id
                                    ? 'bg-[var(--surface-highlight)] text-[var(--accent)] font-medium'
                                    : 'text-[var(--text-muted)] hover:bg-[var(--surface)] hover:text-[var(--text-strong)]'
                                    }`}
                            >
                                <div className="flex items-center gap-2">
                                    <MessageSquare className="w-3.5 h-3.5 opacity-70" />
                                    <span className="truncate">{chat.title}</span>
                                </div>
                            </button>
                        ))
                    )}
                </div>

                {/* Sidebar Footer */}
                <div className="p-4 flex flex-col gap-2 mt-auto" style={{ borderTop: '1px solid var(--border)' }}>
                    <div className="flex items-center justify-between pt-2">
                        <div className="hidden md:block">
                            <ThemeToggle />
                        </div>
                        {token ? (
                            <button
                                onClick={handleLogout}
                                className="flex items-center gap-2 text-sm text-red-400 hover:text-red-500 transition-colors px-2 py-1"
                            >
                                <LogOut className="w-4 h-4" />
                                <span>Sign Out</span>
                            </button>
                        ) : (
                            <button
                                onClick={() => navigate('/login')}
                                className="flex items-center gap-2 text-sm text-[var(--accent)] hover:opacity-80 transition-colors px-2 py-1"
                            >
                                <History className="w-4 h-4" />
                                <span>Sign In</span>
                            </button>
                        )}
                    </div>
                </div>

                {sidebarOpen && (
                    <button onClick={() => setSidebarOpen(false)}
                        className="md:hidden absolute top-4 right-4 w-8 h-8 rounded-xl flex items-center justify-center bg-[var(--surface)] border border-[var(--border)] text-[var(--text-muted)]">
                        <X className="w-4 h-4" />
                    </button>
                )}
            </motion.div>

            {sidebarOpen && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 bg-black/20 backdrop-blur-sm z-30 md:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* ── MAIN CHAT AREA ── */}
            <div className="flex-1 flex flex-col min-w-0 relative z-10 bg-[var(--bg)] transition-colors duration-500">

                {/* Mobile Header */}
                <div className="md:hidden flex items-center justify-between p-4 border-b border-[var(--border)] bg-[var(--bg-secondary)]">
                    <button onClick={() => setSidebarOpen(true)}
                        className="w-10 h-10 rounded-xl flex items-center justify-center bg-[var(--surface)] border border-[var(--border)] text-[var(--text-muted)]">
                        <Menu className="w-5 h-5" />
                    </button>
                    <Logo size="small" />
                    <button onClick={startNewChat}
                        className="w-10 h-10 rounded-xl flex items-center justify-center bg-[var(--surface)] border border-[var(--border)] text-[var(--text-muted)]">
                        <MessageSquarePlus className="w-5 h-5" />
                    </button>
                </div>

                {/* Chat Messages */}
                <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 scroll-smooth">
                    <div className="max-w-3xl mx-auto space-y-6">

                        {/* Empty State */}
                        <AnimatePresence>
                            {chatLog.length === 0 && (
                                <motion.div
                                    className="flex flex-col items-center justify-center h-full text-center py-20"
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    transition={{ duration: 0.4 }}
                                >
                                    <div className="mb-6 opacity-80">
                                        <Logo size="large" />
                                    </div>
                                    <h2 className="font-heading text-2xl font-bold text-[var(--text-strong)] mb-2">How can I help you style?</h2>
                                    <p className="text-[var(--text-muted)] text-sm max-w-sm mb-8">
                                        {incognito ? "Incognito Mode Active. History paused." : "Paste an outfit image (Ctrl+V) or ask a question."}
                                    </p>
                                    <div className="flex flex-wrap justify-center gap-3">
                                        {['Summer outfit ideas', 'Formal interview attire', 'Critique my look'].map((q, i) => (
                                            <motion.button
                                                key={i}
                                                whileHover={{ scale: 1.05 }}
                                                whileTap={{ scale: 0.95 }}
                                                onClick={() => setMessage(q)}
                                                className="px-4 py-2 text-xs font-medium text-[var(--text-muted)] bg-[var(--surface)] border border-[var(--border)] rounded-full hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"
                                            >
                                                {q}
                                            </motion.button>
                                        ))}
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Messages List */}
                        <AnimatePresence mode="popLayout">
                            {chatLog.map((msg, index) => (
                                <motion.div
                                    key={msg.id || index}
                                    layout
                                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                                    animate={{ opacity: 1, scale: 1, y: 0 }}
                                    transition={{
                                        type: "spring",
                                        stiffness: 300,
                                        damping: 25
                                    }}
                                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                                >
                                    <div className={`max-w-[85%] space-y-2 flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>

                                        {/* Image */}
                                        {msg.image && (
                                            <motion.img
                                                initial={{ opacity: 0 }}
                                                animate={{ opacity: 1 }}
                                                src={msg.image}
                                                alt="Uploaded outfit"
                                                className="max-h-72 w-auto object-cover block rounded-2xl border border-[var(--border)] shadow-sm"
                                            />
                                        )}

                                        {/* Text Bubble */}
                                        {msg.text && (
                                            <div
                                                className="relative px-5 py-3.5 leading-relaxed shadow-sm text-[15px]"
                                                style={msg.role === 'user'
                                                    ? {
                                                        background: incognito ? '#4b5563' : 'var(--user-bubble)', // Dark grey for incognito user
                                                        color: '#ffffff',
                                                        borderRadius: '20px 20px 4px 20px',
                                                    }
                                                    : {
                                                        background: 'var(--bot-bubble)', // Uses CSS var
                                                        color: 'var(--bot-text)',
                                                        border: '1px solid var(--border)',
                                                        borderRadius: '20px 20px 20px 4px',
                                                    }
                                                }>

                                                {msg.role === 'bot' && (
                                                    <div className="flex items-center gap-1.5 mb-2 opacity-70">
                                                        <Sparkles className="w-3 h-3" />
                                                        <span className="text-[10px] font-bold uppercase tracking-wider">FashCo Intelligence</span>
                                                    </div>
                                                )}

                                                <div className="whitespace-pre-wrap">{msg.text}</div>
                                            </div>
                                        )}
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>

                        {/* Typing Indicator */}
                        {loading && (
                            <motion.div
                                className="flex justify-start"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                            >
                                <div className="rounded-2xl px-5 py-4 bg-[var(--surface)] border border-[var(--border)] shadow-sm">
                                    <div className="flex items-center gap-1.5">
                                        <motion.div
                                            className="w-2 h-2 rounded-full bg-[var(--text-muted)]"
                                            animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
                                            transition={{ repeat: Infinity, duration: 1 }}
                                        />
                                        <motion.div
                                            className="w-2 h-2 rounded-full bg-[var(--text-muted)]"
                                            animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
                                            transition={{ repeat: Infinity, duration: 1, delay: 0.2 }}
                                        />
                                        <motion.div
                                            className="w-2 h-2 rounded-full bg-[var(--text-muted)]"
                                            animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
                                            transition={{ repeat: Infinity, duration: 1, delay: 0.4 }}
                                        />
                                    </div>
                                </div>
                            </motion.div>
                        )}

                        <div ref={chatEndRef} />
                    </div>
                </div>

                {/* ── Input Area ── */}
                <div className="p-4 sm:p-5 relative z-10 w-full max-w-3xl mx-auto">

                    {/* Pending Image Preview */}
                    <AnimatePresence>
                        {pendingImage && (
                            <motion.div
                                className="mb-3 flex items-center gap-3 p-2 rounded-xl bg-[var(--surface-highlight)] border border-[var(--border)] w-fit"
                                initial={{ opacity: 0, y: 10, scale: 0.9 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: 10, scale: 0.9 }}
                            >
                                <div className="relative group">
                                    <img src={pendingImage.preview} alt="Attached" className="w-16 h-16 object-cover rounded-lg" />
                                    <button onClick={removePendingImage}
                                        className="absolute -top-2 -right-2 w-5 h-5 rounded-full flex items-center justify-center bg-[var(--surface)] border border-[var(--border)] hover:bg-red-50 hover:text-red-500 transition-colors">
                                        <X className="w-3 h-3" />
                                    </button>
                                </div>
                                <span className="text-xs font-medium text-[var(--text-muted)] pr-2">Image attached</span>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Input Bar */}
                    <motion.div
                        className="soft-input flex items-center gap-2 p-1.5 w-full bg-[var(--bg-secondary)]"
                        layout
                    >
                        <button onClick={() => fileInputRef.current?.click()}
                            className="w-10 h-10 rounded-xl flex items-center justify-center text-[var(--text-muted)] hover:bg-[var(--surface)] hover:text-[var(--accent)] transition-all"
                            title="Attach image">
                            <Paperclip className="w-5 h-5" />
                        </button>
                        <input ref={fileInputRef} type="file" className="hidden" accept="image/*" onChange={handleImageSelect} />

                        <input
                            type="text"
                            className="flex-1 bg-transparent border-none outline-none px-2 py-3 text-[var(--text-strong)] placeholder-[var(--text-muted)] text-[15px]"
                            placeholder={incognito ? "Ask privately..." : (pendingImage ? "Add a caption..." : "Ask anything... (Ctrl+V to paste image)")}
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            onKeyDown={handleKeyDown}
                        />

                        <motion.button
                            onClick={handleSend}
                            disabled={loading || (!message.trim() && !pendingImage)}
                            className={`w-10 h-10 rounded-xl flex items-center justify-center text-white transition-all hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed ${incognito ? 'bg-gray-600' : 'bg-[var(--accent)]'}`}
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                        >
                            {incognito ? <Ghost className="w-5 h-5" /> : <Send className="w-5 h-5" />}
                        </motion.button>
                    </motion.div>

                    <div className="text-center mt-2">
                        <span className="text-[10px] text-[var(--text-muted)] opacity-40">Press Enter to send</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
