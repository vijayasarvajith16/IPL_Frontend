/* ── Shared Framer Motion animation variants ── */

export const pageFade = {
    initial: { opacity: 0, y: 18 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] } },
    exit: { opacity: 0, y: -10, transition: { duration: 0.2 } },
}

export const fadeUp = {
    initial: { opacity: 0, y: 24 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } },
}

export const fadeIn = {
    initial: { opacity: 0 },
    animate: { opacity: 1, transition: { duration: 0.4 } },
}

export const staggerContainer = {
    animate: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } },
}

export const cardItem = {
    initial: { opacity: 0, y: 30, scale: 0.96 },
    animate: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.4, ease: 'easeOut' } },
}

export const sidebarSlide = {
    initial: { x: -260, opacity: 0 },
    animate: { x: 0, opacity: 1, transition: { duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] } },
}

/* Hover / tap presets (passed directly to motion components) */
export const hoverLift = { scale: 1.02, y: -3, transition: { duration: 0.2 } }
export const hoverGlow = { scale: 1.04, transition: { duration: 0.15 } }
export const tapPress = { scale: 0.95 }
export const tapShrink = { scale: 0.97 }

export const swapSpin = (deg = 180) => ({
    rotate: deg,
    transition: { type: 'spring', stiffness: 260, damping: 20 },
})

export const outputReveal = {
    initial: { opacity: 0, height: 0, scaleY: 0.95 },
    animate: {
        opacity: 1, height: 'auto', scaleY: 1,
        transition: { duration: 0.35, ease: 'easeOut' }
    },
}

export const bubbleIn = (side = 'left') => ({
    initial: { opacity: 0, x: side === 'left' ? -20 : 20, scale: 0.9 },
    animate: { opacity: 1, x: 0, scale: 1, transition: { duration: 0.3, ease: 'easeOut' } },
})
