import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';
import { motion, useSpring } from 'framer-motion';
import Logo from '../components/Logo';
import ThemeToggle from '../components/ThemeToggle';

export default function Home() {
    const navigate = useNavigate();
    const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

    useEffect(() => {
        const handleMouseMove = (e) => {
            setMousePosition({
                x: (e.clientX / window.innerWidth) * 2 - 1,
                y: (e.clientY / window.innerHeight) * 2 - 1
            });
        };
        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, []);

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1,
                delayChildren: 0.2
            }
        }
    };

    const itemVariants = {
        hidden: { y: 20, opacity: 0 },
        visible: {
            y: 0,
            opacity: 1,
            transition: {
                type: "spring",
                stiffness: 100,
                damping: 10
            }
        }
    };

    // Correctly using useSpring for simple parallax damping if needed,
    // but here we can just use the state directly for simpler implementation or simpler easing.

    return (
        <motion.div
            className="min-h-screen relative overflow-hidden bg-[var(--bg)] transition-colors duration-500"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
        >

            {/* Parallax Blobs */}
            <motion.div
                className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-[var(--accent)] opacity-[0.08] blur-[120px]"
                animate={{
                    x: mousePosition.x * -30,
                    y: mousePosition.y * -30
                }}
                transition={{ type: "spring", damping: 50, stiffness: 50 }}
            />
            <motion.div
                className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-[var(--accent-pink)] opacity-[0.08] blur-[120px]"
                animate={{
                    x: mousePosition.x * 30,
                    y: mousePosition.y * 30
                }}
                transition={{ type: "spring", damping: 50, stiffness: 50 }}
            />

            {/* Navigation */}
            <motion.nav
                className="relative z-20 flex items-center justify-between px-6 sm:px-8 py-6 max-w-6xl mx-auto"
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.2 }}
            >
                <Logo size="normal" />
                <div className="flex items-center gap-4">
                    <ThemeToggle />
                </div>
            </motion.nav>

            {/* Hero Section */}
            <motion.div
                className="relative z-10 flex flex-col items-center justify-center px-4 pt-20 pb-16 sm:pt-32"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
            >
                {/* Minimal Badge */}
                <motion.div variants={itemVariants} className="mb-8">
                    <motion.div
                        className="px-3 py-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-highlight)] flex items-center gap-2 backdrop-blur-sm cursor-default"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                    >
                        <Sparkles className="w-3.5 h-3.5 text-[var(--accent)]" />
                        <span className="text-xs font-medium text-[var(--text-muted)] tracking-wide uppercase">AI Stylist v2.0</span>
                    </motion.div>
                </motion.div>

                {/* Main Headline */}
                <motion.h1
                    className="font-heading text-center text-5xl sm:text-7xl font-bold leading-tight mb-6 tracking-tight text-[var(--text-strong)]"
                    variants={itemVariants}
                >
                    Curate your <br className="hidden sm:block" />
                    <span className="shimmer-text bg-clip-text text-transparent bg-gradient-to-r from-[var(--text-strong)] via-[var(--accent)] to-[var(--text-strong)] bg-[length:200%_auto] animate-shimmer">
                        signature look.
                    </span>
                </motion.h1>

                {/* Subtitle */}
                <motion.p
                    className="text-center text-lg text-[var(--text-muted)] max-w-xl mx-auto leading-relaxed mb-12 font-normal"
                    variants={itemVariants}
                >
                    Instant, personalized fashion critiques and outfit suggestions powered by advanced AI. Minimalist, private, and precise.
                </motion.p>

                {/* CTA Button */}
                <motion.div variants={itemVariants}>
                    <motion.button
                        onClick={() => navigate('/chat')}
                        className="group relative inline-flex items-center gap-2.5 px-8 py-3.5 text-base rounded-full bg-[var(--accent)] text-white font-medium shadow-lg hover:shadow-xl transition-all"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                    >
                        <span>Start Styling</span>
                        <motion.span
                            animate={{ x: [0, 4, 0] }}
                            transition={{ repeat: Infinity, duration: 1.2, ease: "easeInOut" }}
                        >
                            <ArrowRight className="w-4 h-4" />
                        </motion.span>
                    </motion.button>
                </motion.div>

            </motion.div>

            {/* Minimal Footer */}
            <motion.div
                className="fixed bottom-6 left-0 right-0 text-center z-10"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.5 }}
            >
                <p className="text-[10px] text-[var(--text-muted)] uppercase tracking-widest opacity-50">
                    © 2026 FashCo. Designed by BrainWave.
                </p>
            </motion.div>
        </motion.div>
    );
}
