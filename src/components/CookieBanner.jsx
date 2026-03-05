import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import COPY from '../data/COPY';

export default function CookieBanner() {
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const wasDismissed = localStorage.getItem('cookie-banner-dismissed');
        if (!wasDismissed) {
            setVisible(true);
        }
    }, []);

    const handleDismiss = () => {
        setVisible(false);
        localStorage.setItem('cookie-banner-dismissed', 'true');
    };

    return (
        <AnimatePresence>
            {visible && (
                <motion.div
                    className="cookie-banner"
                    id="cookie-banner"
                    initial={{ opacity: 0, x: -20, y: 10 }}
                    animate={{ opacity: 1, x: 0, y: 0 }}
                    exit={{ opacity: 0, x: -40, y: 8 }}
                    transition={{
                        duration: 0.8,
                        ease: [0.4, 0, 0.2, 1],
                    }}
                >
                    <span className="cookie-banner__text">{COPY.cookieBanner}</span>
                    <button
                        className="cookie-banner__btn"
                        onClick={handleDismiss}
                        id="cookie-dismiss-btn"
                    >
                        {COPY.cookieButton}
                    </button>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
