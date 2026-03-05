import { useState, useEffect } from 'react';
import COPY from '../data/COPY';

export default function CookieBanner() {
    const [dismissed, setDismissed] = useState(true);

    useEffect(() => {
        const wasDismissed = sessionStorage.getItem('cookie-banner-dismissed');
        if (!wasDismissed) {
            setDismissed(false);
        }
    }, []);

    const handleDismiss = () => {
        setDismissed(true);
        sessionStorage.setItem('cookie-banner-dismissed', 'true');
    };

    if (dismissed) return null;

    return (
        <div className="cookie-banner" id="cookie-banner">
            <span className="cookie-banner__text">{COPY.cookieBanner}</span>
            <button
                className="cookie-banner__btn"
                onClick={handleDismiss}
                id="cookie-dismiss-btn"
            >
                {COPY.cookieButton}
            </button>
        </div>
    );
}
