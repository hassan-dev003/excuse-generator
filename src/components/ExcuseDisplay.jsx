import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import COPY, { getRoundCopy } from '../data/COPY';

const TIRED_SPRING = { type: 'spring', stiffness: 40, damping: 20 };

// Round-based text colors — legibility first
function disclaimerColor(round) {
    if (round >= 5) return '#bbb';
    if (round >= 4) return '#999';
    return '#666';
}

function commentaryColor(round) {
    if (round >= 5) return '#ccc';
    if (round >= 4) return '#999';
    if (round >= 2) return '#888';
    return '#555';
}

// ── Per-round decay for rounds 1-5 ──
const ROUND_DECAY = [
    // R1
    {
        cardRotate: 0, cardY: 0, borderWidth: 3, borderColor: '#1a1a1a', borderStyle: 'solid',
        fontSize: 18, bubbleX: 0, bubbleRotate: 0, counterX: 0,
        watermark: 0.04, watermarkText: 'draft', copyOpacity: 1
    },
    // R2
    {
        cardRotate: 0, cardY: 0, borderWidth: 3, borderColor: '#1a1a1a', borderStyle: 'solid',
        fontSize: 18, bubbleX: 0, bubbleRotate: 0, counterX: 0,
        watermark: 0.04, watermarkText: 'draft', copyOpacity: 1
    },
    // R3
    {
        cardRotate: 0.6, cardY: 0, borderWidth: 2, borderColor: '#aaa', borderStyle: 'solid',
        fontSize: 17, bubbleX: 3, bubbleRotate: 0, counterX: -2,
        watermark: 0.06, watermarkText: 'we tried', copyOpacity: 1
    },
    // R4
    {
        cardRotate: 1.2, cardY: 4, borderWidth: 2, borderColor: '#aaa', borderStyle: 'dashed',
        fontSize: 16, bubbleX: 6, bubbleRotate: 0, counterX: -2,
        watermark: 0.08, watermarkText: 'we tried', copyOpacity: 1
    },
    // R5
    {
        cardRotate: 1.8, cardY: 6, borderWidth: 2, borderColor: '#bbb', borderStyle: 'dashed',
        fontSize: 15, bubbleX: 10, bubbleRotate: -2, counterX: -2,
        watermark: 0.10, watermarkText: 'we tried', copyOpacity: 0.7
    },
];

function getDecay(round) {
    if (round >= 5) return null; // round 6+ uses keyframe sequence
    return ROUND_DECAY[Math.min(round, ROUND_DECAY.length - 1)];
}

// ── Margin Scribbles SVG ──
function MarginScribbles() {
    return (
        <motion.svg
            className="margin-scribbles"
            width="28"
            height="120"
            viewBox="0 0 28 120"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.3 }}
            transition={{ duration: 1.2 }}
        >
            {/* Looping doodle */}
            <path d="M8 15 Q14 8 18 18 Q22 28 14 30 Q6 32 8 22 Q10 12 16 14" stroke="#888" strokeWidth="1.2" strokeLinecap="round" fill="none" />
            {/* Horizontal scratch 1 */}
            <path d="M4 52 Q10 50 24 53" stroke="#888" strokeWidth="1" strokeLinecap="round" fill="none" />
            {/* Horizontal scratch 2 */}
            <path d="M6 62 Q14 60 22 63" stroke="#888" strokeWidth="1.4" strokeLinecap="round" fill="none" />
            {/* Small circle */}
            <circle cx="14" cy="90" r="5" stroke="#888" strokeWidth="1" fill="none" />
        </motion.svg>
    );
}

// ── Tracked changes parser ──
// Matches ~~deleted~~ [replacement] from API output
const TRACKED_CHANGE_RE = /~~(.*?)~~\s*\[(.*?)\]/g;

function parseTrackedChanges(text) {
    if (!text || typeof text !== 'string') return [text];

    const parts = [];
    let lastIndex = 0;
    let match;

    // Reset regex state
    TRACKED_CHANGE_RE.lastIndex = 0;

    while ((match = TRACKED_CHANGE_RE.exec(text)) !== null) {
        // Text before the match
        if (match.index > lastIndex) {
            parts.push(text.substring(lastIndex, match.index));
        }
        parts.push({ type: 'delete', text: match[1] });
        parts.push(' ');
        parts.push({ type: 'insert', text: match[2] });
        lastIndex = match.index + match[0].length;
    }

    // Remaining text after last match
    if (lastIndex < text.length) {
        parts.push(text.substring(lastIndex));
    }

    // If no tracked changes found, return raw text
    if (parts.length === 0) return [text];
    return parts;
}

function ExcuseText({ text }) {
    if (typeof text !== 'string') return <>{text}</>;

    const parts = parseTrackedChanges(text);

    // Single string part = no tracked changes found
    if (parts.length === 1 && typeof parts[0] === 'string') return <>{parts[0]}</>;

    return (
        <>
            {parts.map((part, i) => {
                if (typeof part === 'string') return <span key={i}>{part}</span>;
                if (part.type === 'delete') return <span key={i} className="tracked-delete">{part.text}</span>;
                if (part.type === 'insert') return <span key={i} className="tracked-insert">{part.text}</span>;
                return null;
            })}
        </>
    );
}

// ── Confetti ──
function sadConfetti() {
    confetti({
        particleCount: 1, spread: 15, startVelocity: 12, gravity: 0.4,
        ticks: 120, colors: ['#aaa'], scalar: 0.8, origin: { x: 0.5, y: 0.7 },
        disableForReducedMotion: true,
    });
}

// Strips ~~deleted~~ [replacement] markup — keeps only the replacement word
function cleanExcuseText(raw) {
    if (!raw || typeof raw !== 'string') return raw;
    return raw.replace(/~~.*?~~\s*\[(.*?)\]/g, '$1');
}

// ── Copy Button ── always reachable
function CopyButton({ text, round }) {
    const [copied, setCopied] = useState(false);
    const handleCopy = async () => {
        const clean = cleanExcuseText(text);
        try { await navigator.clipboard.writeText(clean); }
        catch {
            const ta = document.createElement('textarea');
            ta.value = clean;
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            document.body.removeChild(ta);
        }
        setCopied(true);
        sadConfetti();
        setTimeout(() => setCopied(false), 2500);
    };
    const copiedText = round >= 5 ? COPY.copyButton.copiedLate : COPY.copyButton.copied;
    const decay = getDecay(round);
    const isRound6 = round >= 5;

    return (
        <motion.button
            className={`copy-btn ${copied ? 'copy-btn--copied' : ''}`}
            onClick={handleCopy}
            id="copy-btn"
            animate={isRound6
                ? { y: 14, opacity: 0.4 }
                : { y: 0, opacity: decay?.copyOpacity ?? 1 }
            }
            transition={isRound6
                ? { duration: 0.6, delay: 0.4, ease: 'easeOut' }
                : TIRED_SPRING
            }
            style={{ position: 'relative', zIndex: 10 }}
        >
            {copied ? copiedText : COPY.copyButton.default}
        </motion.button>
    );
}

// ── Comment Bubble ──
function CommentBubble({ round }) {
    const commentary = getRoundCopy(COPY.commentary, round);
    const isLate = round >= 5;
    const isRound6 = round >= 5;
    const subtext = round === 2 ? '— is this really the best we have?' : null;

    // Round 6: independent fall animation
    if (isRound6) {
        return (
            <motion.div
                className="comment-bubble comment-bubble--late"
                initial={{ opacity: 0, x: 10, rotate: 0 }}
                animate={{
                    opacity: 0.65,
                    rotate: -22,
                    y: 160,
                    x: -16,
                }}
                transition={{
                    duration: 1.8,
                    delay: 0.2,
                    ease: [0.25, 0.46, 0.45, 0.94],
                }}
            >
                <div className="comment-bubble__author">excuse generator</div>
                <div style={{ color: commentaryColor(round) }}>{commentary}</div>
            </motion.div>
        );
    }

    const decay = getDecay(round);
    return (
        <motion.div
            className={`comment-bubble ${isLate ? 'comment-bubble--late' : ''}`}
            initial={{ opacity: 0, x: 10 }}
            animate={{
                opacity: 1,
                x: decay?.bubbleX ?? 0,
                rotate: decay?.bubbleRotate ?? 0,
            }}
            transition={{ duration: 0.4, delay: 0.2 }}
        >
            <div className="comment-bubble__author">excuse generator</div>
            <div style={{ color: commentaryColor(round) }}>{commentary}</div>
            {subtext && <div className="comment-bubble__subtext">{subtext}</div>}
        </motion.div>
    );
}

// ── Attempt Counter ──
function AttemptCounter({ round }) {
    const attempt = round + 1;
    const decay = getDecay(round);
    const dotClass =
        round >= 4 ? 'attempt-counter__dot--danger' :
            round >= 2 ? 'attempt-counter__dot--warm' : '';
    const badge =
        round >= 5 ? { text: '💀', danger: true } :
            round >= 2 ? { text: 'getting worse', danger: false } :
                null;

    return (
        <motion.div
            className="attempt-counter animate-fade-in"
            animate={{ x: decay?.counterX ?? 0 }}
            transition={TIRED_SPRING}
        >
            <span className={`attempt-counter__dot ${dotClass}`} />
            <span>draft · attempt {attempt}</span>
            {badge && (
                <span className={`attempt-counter__badge ${badge.danger ? 'attempt-counter__badge--danger' : ''}`}>
                    {badge.text}
                </span>
            )}
        </motion.div>
    );
}

// ── Loading ──
function LoadingState({ round }) {
    const loadingText = getRoundCopy(COPY.loadingMessages, round);
    if (round >= 4) {
        return (
            <div className="excuse-section">
                <div className="loading">
                    <div className="loading__dots"><span className="loading__dot loading__dot--solo" /></div>
                    <p className="loading__text">{loadingText}</p>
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
                <p className="loading__text">{loadingText}</p>
            </div>
        </div>
    );
}

// ── Card for rounds 1-5 ──
function ExcuseCardNormal({ excuse, round, decay, disclaimer }) {
    return (
        <motion.div
            key={`excuse-${round}`}
            className="excuse-card"
            initial={{ opacity: 0, y: 12 }}
            animate={{
                opacity: 1,
                y: decay.cardY,
                rotate: decay.cardRotate,
            }}
            transition={TIRED_SPRING}
            style={{
                borderLeftWidth: `${decay.borderWidth}px`,
                borderLeftStyle: decay.borderStyle,
                borderLeftColor: decay.borderColor,
            }}
        >
            <motion.div
                className="excuse-card__watermark"
                initial={{ opacity: 0 }}
                animate={{ opacity: decay.watermark }}
                transition={{ duration: 1.2 }}
                style={{ color: `rgba(0,0,0,${decay.watermark})` }}
            >
                {decay.watermarkText}
            </motion.div>

            <motion.p
                className="excuse-card__text"
                animate={{ fontSize: `${decay.fontSize}px` }}
                transition={TIRED_SPRING}
            >
                <ExcuseText text={excuse} />
            </motion.p>

            <p className="excuse-card__disclaimer" style={{ color: disclaimerColor(round) }}>⚠️ {disclaimer}</p>
        </motion.div>
    );
}

// ── Card for round 6: THE FALL ──
function ExcuseCardFalling({ excuse, round, disclaimer }) {
    return (
        <motion.div
            key={`excuse-fall-${round}`}
            className="excuse-card"
            initial={{ opacity: 1, rotate: 0, y: 0, x: 0 }}
            animate={{
                rotate: [0, 12, 28, 26],
                y: [0, 40, 140, 200],
                x: [0, 4, 12, 20],
                opacity: [1, 1, 0.9, 0.82],
            }}
            transition={{
                duration: 1.4,
                ease: [0.36, 0.07, 0.19, 0.97],
                times: [0, 0.25, 0.7, 1],
            }}
            style={{
                borderLeftWidth: 0,
                borderLeftColor: 'transparent',
            }}
        >
            <motion.div
                className="excuse-card__watermark"
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.12 }}
                transition={{ duration: 1.5 }}
                style={{ color: 'rgba(0,0,0,0.12)' }}
            >
                we tried
            </motion.div>

            <p className="excuse-card__text" style={{ fontSize: 14 }}>
                <ExcuseText text={excuse} />
            </p>

            <p className="excuse-card__disclaimer" style={{ color: disclaimerColor(round) }}>⚠️ {disclaimer}</p>
        </motion.div>
    );
}

// ── Main Export ──
export default function ExcuseDisplay({ excuse, round, isLoading }) {
    const decay = getDecay(round);
    const disclaimer = getRoundCopy(COPY.disclaimer, round);
    const isRound6 = round >= 5;
    const showScribbles = round >= 4;

    if (isLoading) return <LoadingState round={round} />;
    if (!excuse) return null;

    return (
        <div className="excuse-section" id="excuse-display" style={{ position: 'relative' }}>
            <AttemptCounter round={round} />

            {showScribbles && <MarginScribbles />}

            <div className="excuse-display-row">
                <AnimatePresence mode="wait">
                    {isRound6
                        ? <ExcuseCardFalling key="falling" excuse={excuse} round={round} disclaimer={disclaimer} />
                        : <ExcuseCardNormal key="normal" excuse={excuse} round={round} decay={decay} disclaimer={disclaimer} />
                    }
                </AnimatePresence>

                <CommentBubble round={round} />
            </div>

            <div className="excuse-actions" style={{ position: 'relative', zIndex: 10 }}>
                <CopyButton text={excuse} round={round} />
            </div>
        </div>
    );
}
