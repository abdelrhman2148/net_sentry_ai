// Animation Library for NetSentry AI - Phase 10
// Provides reusable animation variants for Framer Motion

import { Variants } from 'framer-motion';

// Timing functions
export const timing = {
    fast: 0.15,
    medium: 0.3,
    slow: 0.5,
    verySlow: 0.8,
};

export const easing = {
    easeOut: [0, 0, 0.2, 1] as const,
    easeIn: [0.4, 0, 1, 1] as const,
    easeInOut: [0.4, 0, 0.2, 1] as const,
    spring: { type: 'spring' as const, stiffness: 300, damping: 30 },
    springBouncy: { type: 'spring' as const, stiffness: 400, damping: 20 },
};

// Fade animations
export const fadeIn: Variants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: { duration: timing.medium, ease: easing.easeOut }
    },
};

export const fadeInUp: Variants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { duration: timing.medium, ease: easing.easeOut }
    },
};

export const fadeInDown: Variants = {
    hidden: { opacity: 0, y: -20 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { duration: timing.medium, ease: easing.easeOut }
    },
};

export const fadeInLeft: Variants = {
    hidden: { opacity: 0, x: -20 },
    visible: {
        opacity: 1,
        x: 0,
        transition: { duration: timing.medium, ease: easing.easeOut }
    },
};

export const fadeInRight: Variants = {
    hidden: { opacity: 0, x: 20 },
    visible: {
        opacity: 1,
        x: 0,
        transition: { duration: timing.medium, ease: easing.easeOut }
    },
};

// Scale animations
export const scaleIn: Variants = {
    hidden: { opacity: 0, scale: 0.9 },
    visible: {
        opacity: 1,
        scale: 1,
        transition: { duration: timing.medium, ease: easing.easeOut }
    },
};

export const scaleInBounce: Variants = {
    hidden: { opacity: 0, scale: 0.8 },
    visible: {
        opacity: 1,
        scale: 1,
        transition: easing.springBouncy
    },
};

// Slide animations
export const slideInUp: Variants = {
    hidden: { y: '100%' },
    visible: {
        y: 0,
        transition: { duration: timing.medium, ease: easing.easeOut }
    },
};

export const slideInDown: Variants = {
    hidden: { y: '-100%' },
    visible: {
        y: 0,
        transition: { duration: timing.medium, ease: easing.easeOut }
    },
};

export const slideInLeft: Variants = {
    hidden: { x: '-100%' },
    visible: {
        x: 0,
        transition: { duration: timing.medium, ease: easing.easeOut }
    },
};

export const slideInRight: Variants = {
    hidden: { x: '100%' },
    visible: {
        x: 0,
        transition: { duration: timing.medium, ease: easing.easeOut }
    },
};

// Stagger animations (for lists)
export const staggerContainer: Variants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.1,
            delayChildren: 0.1,
        },
    },
};

export const staggerItem: Variants = {
    hidden: { opacity: 0, y: 10 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { duration: timing.medium, ease: easing.easeOut }
    },
};

// Hover animations
export const hoverScale = {
    scale: 1.05,
    transition: { duration: timing.fast, ease: easing.easeOut }
};

export const hoverGlow = {
    boxShadow: '0 0 20px var(--color-accentGlow)',
    transition: { duration: timing.fast, ease: easing.easeOut }
};

export const hoverLift = {
    y: -4,
    boxShadow: 'var(--shadow-lg)',
    transition: { duration: timing.fast, ease: easing.easeOut }
};

// Tap animations
export const tapScale = {
    scale: 0.95,
    transition: { duration: timing.fast, ease: easing.easeIn }
};

// Loading animations
export const pulse: Variants = {
    initial: { opacity: 0.6 },
    animate: {
        opacity: 1,
        transition: {
            duration: timing.slow,
            repeat: Infinity,
            repeatType: 'reverse' as const,
            ease: easing.easeInOut
        }
    },
};

export const spin: Variants = {
    initial: { rotate: 0 },
    animate: {
        rotate: 360,
        transition: {
            duration: 1,
            repeat: Infinity,
            ease: 'linear'
        }
    },
};

export const shimmer: Variants = {
    initial: { x: '-100%' },
    animate: {
        x: '100%',
        transition: {
            duration: 1.5,
            repeat: Infinity,
            ease: 'linear'
        }
    },
};

// Success/Error animations
export const successPop: Variants = {
    hidden: { scale: 0, opacity: 0 },
    visible: {
        scale: [0, 1.2, 1],
        opacity: 1,
        transition: {
            duration: timing.medium,
            times: [0, 0.6, 1],
            ease: easing.easeOut
        }
    },
};

export const shake: Variants = {
    initial: { x: 0 },
    animate: {
        x: [-10, 10, -10, 10, 0],
        transition: {
            duration: timing.medium,
            ease: easing.easeInOut
        }
    },
};

// Page transitions
export const pageTransition: Variants = {
    hidden: { opacity: 0, x: -20 },
    visible: {
        opacity: 1,
        x: 0,
        transition: { duration: timing.medium, ease: easing.easeOut }
    },
    exit: {
        opacity: 0,
        x: 20,
        transition: { duration: timing.fast, ease: easing.easeIn }
    },
};

// Modal animations
export const modalBackdrop: Variants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: { duration: timing.fast }
    },
    exit: {
        opacity: 0,
        transition: { duration: timing.fast }
    },
};

export const modalContent: Variants = {
    hidden: { opacity: 0, scale: 0.9, y: 20 },
    visible: {
        opacity: 1,
        scale: 1,
        y: 0,
        transition: { duration: timing.medium, ease: easing.easeOut }
    },
    exit: {
        opacity: 0,
        scale: 0.9,
        y: 20,
        transition: { duration: timing.fast, ease: easing.easeIn }
    },
};

// Notification animations
export const notificationSlide: Variants = {
    hidden: { opacity: 0, x: 100, scale: 0.9 },
    visible: {
        opacity: 1,
        x: 0,
        scale: 1,
        transition: { duration: timing.medium, ease: easing.easeOut }
    },
    exit: {
        opacity: 0,
        x: 100,
        scale: 0.9,
        transition: { duration: timing.fast, ease: easing.easeIn }
    },
};

// Card animations
export const cardHover = {
    y: -8,
    boxShadow: 'var(--shadow-xl)',
    borderColor: 'var(--color-accentPrimary)',
    transition: { duration: timing.fast, ease: easing.easeOut }
};

export const cardTap = {
    scale: 0.98,
    transition: { duration: timing.fast, ease: easing.easeIn }
};

// Skeleton loading
export const skeletonPulse: Variants = {
    initial: { opacity: 0.4 },
    animate: {
        opacity: [0.4, 0.8, 0.4],
        transition: {
            duration: 1.5,
            repeat: Infinity,
            ease: easing.easeInOut
        }
    },
};

// Glow effect
export const glowPulse: Variants = {
    initial: {
        boxShadow: '0 0 10px var(--color-accentGlow)'
    },
    animate: {
        boxShadow: [
            '0 0 10px var(--color-accentGlow)',
            '0 0 30px var(--color-accentGlow)',
            '0 0 10px var(--color-accentGlow)'
        ],
        transition: {
            duration: 2,
            repeat: Infinity,
            ease: easing.easeInOut
        }
    },
};

// Export all as a single object for convenience
export const animations = {
    fadeIn,
    fadeInUp,
    fadeInDown,
    fadeInLeft,
    fadeInRight,
    scaleIn,
    scaleInBounce,
    slideInUp,
    slideInDown,
    slideInLeft,
    slideInRight,
    staggerContainer,
    staggerItem,
    pulse,
    spin,
    shimmer,
    successPop,
    shake,
    pageTransition,
    modalBackdrop,
    modalContent,
    notificationSlide,
    skeletonPulse,
    glowPulse,
};

export const hovers = {
    scale: hoverScale,
    glow: hoverGlow,
    lift: hoverLift,
};

export const taps = {
    scale: tapScale,
};

export const cards = {
    hover: cardHover,
    tap: cardTap,
};
