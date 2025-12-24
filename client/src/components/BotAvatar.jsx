import React from 'react';
import { motion } from 'framer-motion';

const BotAvatar = ({ emotion }) => {
    // Simple SVG Face that changes based on emotion

    const getEyes = () => {
        switch (emotion) {
            case 'happy':
                return (
                    <>
                        <path d="M7 10 Q10 13 13 10" stroke="white" strokeWidth="2" fill="none" />
                        <path d="M19 10 Q22 13 25 10" stroke="white" strokeWidth="2" fill="none" />
                    </>
                );
            case 'sad':
            case 'worry':
                return (
                    <>
                        <path d="M7 12 Q10 9 13 12" stroke="white" strokeWidth="2" fill="none" />
                        <path d="M19 12 Q22 9 25 12" stroke="white" strokeWidth="2" fill="none" />
                    </>
                ); // Inverted curves
            case 'thinking':
                return (
                    <>
                        <circle cx="10" cy="11" r="2" fill="white" />
                        <circle cx="22" cy="11" r="2" fill="white" />
                    </>
                );
            default: // normal
                return (
                    <>
                        <circle cx="10" cy="11" r="2" fill="white" />
                        <circle cx="22" cy="11" r="2" fill="white" />
                    </>
                );
        }
    };

    const getMouth = () => {
        switch (emotion) {
            case 'happy':
            case 'thankyou':
                return <path d="M10 20 Q16 26 22 20" stroke="white" strokeWidth="2" fill="none" />;
            case 'sad':
                return <path d="M10 24 Q16 18 22 24" stroke="white" strokeWidth="2" fill="none" />;
            case 'worry':
                return <path d="M10 22 Q16 22 22 22" stroke="white" strokeWidth="2" fill="none" />; // Straight line
            case 'thinking':
                return <circle cx="16" cy="22" r="2" fill="none" stroke="white" strokeWidth="2" />; // O mouth
            default:
                return <path d="M10 22 Q16 25 22 22" stroke="white" strokeWidth="2" fill="none" />;
        }
    };

    const getColor = () => {
        switch (emotion) {
            case 'happy': return '#10b981'; // Green
            case 'sad': return '#64748b'; // Gray
            case 'worry': return '#f59e0b'; // Amber
            case 'thankyou': return '#ec4899'; // Pink
            default: return '#3b82f6'; // Blue
        }
    };

    return (
        <motion.div
            className="relative w-24 h-24 rounded-full flex items-center justify-center mb-4 transition-colors duration-500"
            style={{
                background: `radial-gradient(circle at 30% 30%, ${getColor()}, #000)`,
                boxShadow: `0 0 20px ${getColor()}`
            }}
            animate={{
                y: [0, -10, 0],
                scale: emotion === 'happy' ? [1, 1.1, 1] : 1
            }}
            transition={{
                y: { duration: 2, repeat: Infinity, ease: "easeInOut" },
                scale: { duration: 0.5 }
            }}
        >
            <svg width="32" height="32" viewBox="0 0 32 32" className="w-16 h-16">
                {getEyes()}
                {getMouth()}
            </svg>
        </motion.div>
    );
};

export default BotAvatar;
