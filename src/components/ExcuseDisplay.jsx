import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import COPY, { getRoundCopy } from '../data/COPY';

const TIRED_SPRING = { type: 'spring', stiffness: 40, damping: 20 };

// Round-based disclaimer colors — legibility first
function disclaimerColor(round) {
    if (round >= 5) return '#bbb';
    if (round >= 4) return '#999';
    return '#666';
}

function commentaryColor(round) {
    if (round >= 5) return '#999';
    if (round >= 4) return '#888';
    if (round >= 2) return '#666';
    return '#000';
}

// ── Per-round decay for rounds 0-4 ──
const ROUND_DECAY = [
    { cardRotate: 0, cardY: 0, borderWidth: 4, fontSize: 14, bubbleX: 0, bubbleRotate: 0, counterX: 0, copyOpacity: 1, watermark: 0.04, watermarkText: 'draft' },
    { cardRotate: 0, cardY: 0, borderWidth: 4, fontSize: 14, bubbleX: 0, bubbleRotate: 0, counterX: 0, copyOpacity: 1, watermark: 0.04, watermarkText: 'draft' },
    { cardRotate: 0.6, cardY: 0, borderWidth: 3, fontSize: 14, bubbleX: 3, bubbleRotate: 0, counterX: -2, copyOpacity: 1, watermark: 0.06, watermarkText: 'we tried' },
    { cardRotate: 1.2, cardY: 4, borderWidth: 2, fontSize: 13, bubbleX: 6, bubbleRotate: 0, counterX: -2, copyOpacity: 1, watermark: 0.08, watermarkText: 'we tried' },
    { cardRotate: 1.8, cardY: 6, borderWidth: 2, fontSize: 13, bubbleX: 10, bubbleRotate: -2, counterX: -2, copyOpacity: 0.7, watermark: 0.10, watermarkText: 'we tried' },
];

function getDecay(round) {
    if (round >= 5) return null;
    return ROUND_DECAY[Math.min(round, ROUND_DECAY.length - 1)];
}

// ── Tracked changes parser ──
const TRACKED_CHANGE_RE = /~~(.*?)~~\s*\[(.*?)\]/g;

function parseTrackedChanges(text) {
    if (!text || typeof text !== 'string') return [text];
    const parts = [];
    let lastIndex = 0;
    let match;
    TRACKED_CHANGE_RE.lastIndex = 0;
    while ((match = TRACKED_CHANGE_RE.exec(text)) !== null) {
        if (match.index > lastIndex) parts.push(text.substring(lastIndex, match.index));
        parts.push({ type: 'delete', text: match[1] });
        parts.push(' ');
        parts.push({ type: 'insert', text: match[2] });
        lastIndex = match.index + match[0].length;
    }
    if (lastIndex < text.length) parts.push(text.substring(lastIndex));
    if (parts.length === 0) return [text];
    return parts;
}

function ExcuseText({ text }) {
    if (typeof text !== 'string') return <>{text}</>;
    const parts = parseTrackedChanges(text);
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

function cleanExcuseText(raw) {
    if (!raw || typeof raw !== 'string') return raw;
    return raw.replace(/~~.*?~~\s*\[(.*?)\]/g, '$1');
}

// ── Confetti ──
function sadConfetti() {
    confetti({
        particleCount: 1, spread: 15, startVelocity: 12, gravity: 0.4,
        ticks: 120, colors: ['#999'], scalar: 0.8, origin: { x: 0.5, y: 0.7 },
        disableForReducedMotion: true,
    });
}

// ── Copy Button ──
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
    const isRound6 = round >= 5;

    return (
        <motion.button
            className={`copy-btn ${copied ? 'copy-btn--copied' : ''}`}
            onClick={handleCopy}
            id="copy-btn"
            animate={isRound6
                ? { y: 14, opacity: 0.4 }
                : { y: 0, opacity: getDecay(round)?.copyOpacity ?? 1 }
            }
            transition={isRound6 ? { duration: 0.6, delay: 0.4, ease: 'easeOut' } : TIRED_SPRING}
            style={{ position: 'relative', zIndex: 10 }}
        >
            {copied ? copiedText : COPY.copyButton.default}
        </motion.button>
    );
}

// ── Comment Bubble (table aesthetic) ──
function CommentBubble({ round }) {
    const commentary = getRoundCopy(COPY.commentary, round);
    const isRound6 = round >= 5;
    const subtext = round === 2 ? '— is this really the best we have?' : null;

    if (isRound6) {
        return (
            <motion.div
                className="comment-bubble comment-bubble--late"
                initial={{ opacity: 0, x: 10, rotate: 0 }}
                animate={{ opacity: 0.65, rotate: -22, y: 160, x: -16 }}
                transition={{ duration: 1.8, delay: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
            >
                <div className="comment-bubble__author">excuse generator</div>
                <div style={{ color: commentaryColor(round) }}>{commentary}</div>
            </motion.div>
        );
    }

    const decay = getDecay(round);
    return (
        <motion.div
            className="comment-bubble"
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: decay?.bubbleX ?? 0, rotate: decay?.bubbleRotate ?? 0 }}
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
    const badge =
        round >= 5 ? { text: '💀', danger: true } :
            round >= 2 ? { text: 'getting worse', danger: false } : null;

    // Round 3+: stray </p> appears
    const strayTag = round >= 2 ? ' </p>' : '';

    return (
        <motion.div
            className="attempt-counter"
            animate={{ x: decay?.counterX ?? 0 }}
            transition={TIRED_SPRING}
        >
            <span>draft · attempt {attempt}{strayTag}</span>
            {badge && (
                <span className={`attempt-counter__badge ${badge.danger ? 'attempt-counter__badge--danger' : ''}`}>
                    {' '}{badge.text}
                </span>
            )}
        </motion.div>
    );
}

// ── Loading ──
function LoadingState({ round }) {
    const loadingText = getRoundCopy(COPY.loadingMessages, round);
    return (
        <div className="excuse-section">
            <div className="loading">
                <p className="loading__text">{loadingText}</p>
            </div>
        </div>
    );
}

// ── Card for rounds 0-4 ──
function ExcuseCardNormal({ excuse, round, decay, disclaimer }) {
    // Round 5 (index 4): Comic Sans
    const isComicSans = round === 4;

    return (
        <motion.div
            key={`excuse-${round}`}
            className={`excuse-card ${isComicSans ? 'excuse-card--pre' : ''}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: decay.cardY, rotate: decay.cardRotate }}
            transition={TIRED_SPRING}
            style={{
                borderLeftWidth: `${decay.borderWidth}px`,
                borderLeftStyle: round >= 3 ? 'dashed' : 'solid',
                borderLeftColor: '#000',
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
                className={`excuse-card__text ${isComicSans ? 'excuse-card__text--comic' : ''}`}
                animate={{ fontSize: `${decay.fontSize}px` }}
                transition={TIRED_SPRING}
            >
                <ExcuseText text={excuse} />
            </motion.p>

            <p className="excuse-card__disclaimer" style={{ color: disclaimerColor(round) }}>
                ⚠️ {disclaimer}
            </p>
        </motion.div>
    );
}

// ── Card for round 6: THE FALL — pre tag aesthetic ──
function ExcuseCardFalling({ excuse, round, disclaimer }) {
    return (
        <motion.div
            key={`excuse-fall-${round}`}
            className="excuse-card excuse-card--pre"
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
            style={{ borderLeftWidth: 0, borderLeftColor: 'transparent' }}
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

            <p className="excuse-card__text" style={{ fontSize: 13, fontFamily: "'Courier New', monospace" }}>
                <ExcuseText text={excuse} />
            </p>

            <p className="excuse-card__disclaimer" style={{ color: disclaimerColor(round) }}>
                ⚠️ {disclaimer}
            </p>
        </motion.div>
    );
}

// ── Main Export ──
export default function ExcuseDisplay({ excuse, round, isLoading }) {
    const decay = getDecay(round);
    const disclaimer = getRoundCopy(COPY.disclaimer, round);
    const isRound6 = round >= 5;

    if (isLoading) return <LoadingState round={round} />;
    if (!excuse) return null;

    return (
        <div className="excuse-section" id="excuse-display" style={{ position: 'relative' }}>
            <AttemptCounter round={round} />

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
