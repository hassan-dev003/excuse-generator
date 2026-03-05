import { useState } from 'react';
import { ROUND_META } from '../data/roundMeta';

function CopyButton({ text }) {
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(text);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            // fallback
            const ta = document.createElement('textarea');
            ta.value = text;
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            document.body.removeChild(ta);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    return (
        <button
            className={`copy-btn ${copied ? 'copy-btn--copied' : ''}`}
            onClick={handleCopy}
            id="copy-btn"
        >
            {copied ? 'copied. godspeed.' : 'copy'}
        </button>
    );
}

export default function ExcuseDisplay({ excuse, round, isLoading }) {
    const meta = ROUND_META[Math.min(round, ROUND_META.length - 1)];

    // Round-based visual degradation class
    const degradeClass =
        round >= 5 ? 'excuse-card--round-5' :
            round >= 4 ? 'excuse-card--round-4' :
                round >= 3 ? 'excuse-card--round-3' : '';

    if (isLoading) {
        return (
            <div className="excuse-section">
                <div className="loading">
                    <div className="loading__dots">
                        <span className="loading__dot" />
                        <span className="loading__dot" />
                        <span className="loading__dot" />
                    </div>
                    <p className="loading__text">{meta.loading}</p>
                </div>
            </div>
        );
    }

    if (!excuse) return null;

    return (
        <div className="excuse-section animate-slide-up" id="excuse-display">
            <div className={`excuse-card ${degradeClass}`}>
                <p className="excuse-card__text">{excuse}</p>
                <p className="excuse-card__disclaimer">⚠️ {meta.disclaimer}</p>
            </div>

            <p className="app-comment animate-fade-in">{meta.comment}</p>

            <div className="excuse-actions">
                <CopyButton text={excuse} />
            </div>
        </div>
    );
}
