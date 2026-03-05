import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ROUND_META } from '../data/roundMeta';

const TIRED_SPRING = { type: 'spring', stiffness: 40, damping: 20 };

// Per-round visual decay config
const ROUND_STYLES = [
    // Round 1: baseline — everything fine
    { rotate: 0, y: 0, borderOpacity: 1, borderStyle: 'dashed', fontSize: 0.95, commentSize: 0.76, watermark: 0 },
    // Round 2: slight tilt, thinner border
    { rotate: 0.5, y: 0, borderOpacity: 0.85, borderStyle: 'dashed', fontSize: 0.95, commentSize: 0.74, watermark: 0 },
    // Round 3: more tilt, dashed stays
    { rotate: 1.2, y: 0, borderOpacity: 0.7, borderStyle: 'dashed', fontSize: 0.93, commentSize: 0.72, watermark: 0 },
    // Round 4: heavy tilt, dotted, watermark appears
    { rotate: 2, y: 0, borderOpacity: 0.5, borderStyle: 'dotted', fontSize: 0.9, commentSize: 0.7, watermark: 0.06 },
    // Round 5: bad
    { rotate: 3, y: 0, borderOpacity: 0.3, borderStyle: 'dotted', fontSize: 0.86, commentSize: 0.68, watermark: 0.1 },
    // Round 6+: giving up
    { rotate: 3, y: 4, borderOpacity: 0, borderStyle: 'none', fontSize: 0.82, commentSize: 0.66, watermark: 0.15 },
];

function getDecay(round) {
    return ROUND_STYLES[Math.min(round, ROUND_STYLES.length - 1)];
}

function CopyButton({ text }) {
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(text);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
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

function LoadingState({ round, meta }) {
    // Round 5+: single blinking dot
    if (round >= 4) {
        return (
            <div className="excuse-section">
                <div className="loading">
                    <div className="loading__dots">
                        <span className="loading__dot loading__dot--solo" />
                    </div>
                    <p className="loading__text">{meta.loading}</p>
                </div>
            </div>
        );
    }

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

export default function ExcuseDisplay({ excuse, round, isLoading }) {
    const meta = ROUND_META[Math.min(round, ROUND_META.length - 1)];
    const decay = getDecay(round);

    if (isLoading) {
        return <LoadingState round={round} meta={meta} />;
    }

    if (!excuse) return null;

    return (
        <div className="excuse-section" id="excuse-display">
            <AnimatePresence mode="wait">
                <motion.div
                    key={`excuse-${round}`}
                    className="excuse-card"
                    initial={{ opacity: 0, y: 16 }}
                    animate={{
                        opacity: 1,
                        y: decay.y,
                        rotate: decay.rotate,
                    }}
                    transition={TIRED_SPRING}
                    style={{
                        borderStyle: decay.borderStyle,
                        borderWidth: decay.borderStyle === 'none' ? 0 : '1.5px',
                        borderColor: `rgba(58, 55, 47, ${decay.borderOpacity})`,
                    }}
                >
                    {/* "we tried" watermark */}
                    {decay.watermark > 0 && (
                        <motion.div
                            className="excuse-card__watermark"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: decay.watermark }}
                            transition={{ duration: 1.5, ease: 'easeOut' }}
                        >
                            we tried
                        </motion.div>
                    )}

                    <motion.p
                        className="excuse-card__text"
                        animate={{ fontSize: `${decay.fontSize}rem` }}
                        transition={TIRED_SPRING}
                    >
                        {excuse}
                    </motion.p>

                    <p className="excuse-card__disclaimer">
                        ⚠️ {meta.disclaimer}
                    </p>
                </motion.div>
            </AnimatePresence>

            <motion.p
                className="app-comment"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, fontSize: `${decay.commentSize}rem` }}
                transition={{ ...TIRED_SPRING, delay: 0.15 }}
            >
                {meta.comment}
            </motion.p>

            <div className="excuse-actions">
                <CopyButton text={excuse} />
            </div>
        </div>
    );
}
