import React from 'react';
import { motion } from 'framer-motion';

export default function Logo({ size = "normal" }) {
    const isLarge = size === "large";
    const containerSize = isLarge ? "w-14 h-14" : "w-10 h-10";
    const textSize = isLarge ? "text-4xl" : "text-xl";

    // Complex animation variants
    const iconVariants = {
        initial: { rotate: 0, scale: 1 },
        hover: {
            rotate: 180,
            scale: 1.1,
            transition: {
                type: "spring",
                stiffness: 260,
                damping: 20
            }
        }
    };

    const sparkleVariants = {
        animate: {
            scale: [1, 1.2, 1],
            opacity: [0.8, 1, 0.8],
            transition: {
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut"
            }
        }
    };

    return (
        <motion.div
            className="group flex items-center gap-3 cursor-pointer select-none"
            initial="initial"
            whileHover="hover"
        >
            <motion.div
                className={`${containerSize} relative flex items-center justify-center rounded-2xl bg-[var(--accent-gradient)] shadow-lg shine-effect overflow-hidden`}
                variants={iconVariants}
                style={{
                    boxShadow: '0 8px 32px var(--accent-glow)'
                }}
            >
                {/* Simulated shine/glass reflection */}
                <div className="absolute inset-0 bg-gradient-to-tr from-white/20 to-transparent opacity-50" />

                {/* Central Star/Sparkle Logic using SVG paths for custom shape */}
                <svg viewBox="0 0 24 24" fill="none" className={isLarge ? "w-8 h-8" : "w-5 h-5"} xmlns="http://www.w3.org/2000/svg">
                    <motion.path
                        d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z"
                        fill="white"
                        stroke="white"
                        strokeWidth="1"
                        variants={sparkleVariants}
                        animate="animate"
                    />
                </svg>
            </motion.div>

            <div className="flex flex-col justify-center overflow-hidden">
                <motion.span
                    className={`font-heading ${textSize} font-bold tracking-tight leading-none text-[var(--text-strong)] drop-shadow-sm`}
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.2, type: "spring" }}
                >
                    FashCo.
                </motion.span>
                <motion.span
                    className="text-[9px] font-medium tracking-[0.2em] text-[var(--accent)] uppercase"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4 }}
                >
                    Stylist
                </motion.span>
            </div>
        </motion.div>
    );
}
