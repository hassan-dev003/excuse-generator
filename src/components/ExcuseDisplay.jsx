import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import COPY, { getRoundCopy } from '../data/COPY';

const TIRED_SPRING = { type: 'spring', stiffness: 40, damping: 20 };

const ROUND_STYLES = [
    { rotate: 0, y: 0, borderWidth: 3, fontSize: 18, commentSize: 10, watermark: 0.04, watermarkText: 'draft' },
    { rotate: 0, y: 0, borderWidth: 3, fontSize: 18, commentSize: 10, watermark: 0.04, watermarkText: 'draft' },
    { rotate: 0.3, y: 0, borderWidth: 2, fontSize: 17, commentSize: 10, watermark: 0.06, watermarkText: 'we tried' },
    { rotate: 0.8, y: 0, borderWidth: 2, fontSize: 16, commentSize: 9, watermark: 0.08, watermarkText: 'we tried' },
    { rotate: 1.5, y: 0, borderWidth: 1, fontSize: 15, commentSize: 9, watermark: 0.10, watermarkText: 'we tried' },
    { rotate: 2, y: 3, borderWidth: 0, fontSize: 14, commentSize: 9, watermark: 0.12, watermarkText: 'we tried' },
];

function getDecay(round) {
    return ROUND_STYLES[Math.min(round, ROUND_STYLES.length - 1)];
}

// Tracked changes: insert some markup at round 3+
function applyTrackedChanges(text, round) {
    if (round < 2 || !text) return text;

    const sentences = text.split('. ');
    if (sentences.length < 2) return text;

    // Pick a word from the first sentence to "delete" and "replace"
    const words = sentences[0].split(' ');
    if (words.length < 4) return text;

    const deleteIdx = Math.min(2, words.length - 2);
    const deleteWord = words[deleteIdx];
    const insertWord = round >= 4 ? 'somehow' : 'actually';

    const parts = [];
    let firstSentence = sentences[0];
    const splitPoint = firstSentence.indexOf(deleteWord);

    if (splitPoint === -1) return text;

    parts.push(firstSentence.substring(0, splitPoint));
    parts.push({ type: 'delete', text: deleteWord });
    parts.push(' ');
    parts.push({ type: 'insert', text: insertWord });
    parts.push(firstSentence.substring(splitPoint + deleteWord.length));

    if (sentences.length > 1) {
        parts.push('. ' + sentences.slice(1).join('. '));
    }

    return parts;
}

function ExcuseText({ text, round }) {
    if (round < 2 || typeof text !== 'string') {
        return <>{text}</>;
    }

    const parts = applyTrackedChanges(text, round);
    if (typeof parts === 'string') return <>{parts}</>;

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

function sadConfetti() {
    confetti({
        particleCount: 1,
        spread: 15,
        startVelocity: 12,
        gravity: 0.4,
        ticks: 120,
        colors: ['#aaa'],
        scalar: 0.8,
        origin: { x: 0.5, y: 0.7 },
        disableForReducedMotion: true,
    });
}

function CopyButton({ text, round }) {
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(text);
        } catch {
            const ta = document.createElement('textarea');
            ta.value = text;
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            document.body.removeChild(ta);
        }
        setCopied(true);
        sadConfetti();
        setTimeout(() => setCopied(false), 2500);
    };

    const copiedText = round >= 5
        ? COPY.copyButton.copiedLate
        : COPY.copyButton.copied;

    return (
        <button
            className={`copy-btn ${copied ? 'copy-btn--copied' : ''}`}
            onClick={handleCopy}
            id="copy-btn"
        >
            {copied ? copiedText : COPY.copyButton.default}
        </button>
    );
}

function CommentBubble({ round }) {
    const commentary = getRoundCopy(COPY.commentary, round);
    const isLate = round >= 5;

    // Subtext for mid-rounds
    const subtext = round === 2
        ? '— is this really the best we have?'
        : round >= 5
            ? null
            : null;

    return (
        <motion.div
            className={`comment-bubble ${isLate ? 'comment-bubble--late' : ''}`}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
        >
            <div className="comment-bubble__author">excuse generator</div>
            <div>{commentary}</div>
            {subtext && <div className="comment-bubble__subtext">{subtext}</div>}
        </motion.div>
    );
}

function AttemptCounter({ round }) {
    const attempt = round + 1;
    const dotClass =
        round >= 4 ? 'attempt-counter__dot--danger' :
            round >= 2 ? 'attempt-counter__dot--warm' : '';

    const badge =
        round >= 5 ? { text: '💀', danger: true } :
            round >= 2 ? { text: 'getting worse', danger: false } :
                null;

    return (
        <div className="attempt-counter animate-fade-in">
            <span className={`attempt-counter__dot ${dotClass}`} />
            <span>draft · attempt {attempt}</span>
            {badge && (
                <span className={`attempt-counter__badge ${badge.danger ? 'attempt-counter__badge--danger' : ''}`}>
                    {badge.text}
                </span>
            )}
        </div>
    );
}

function LoadingState({ round }) {
    const loadingText = getRoundCopy(COPY.loadingMessages, round);

    if (round >= 4) {
        return (
            <div className="excuse-section">
                <div className="loading">
                    <div className="loading__dots">
                        <span className="loading__dot loading__dot--solo" />
                    </div>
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

export default function ExcuseDisplay({ excuse, round, isLoading }) {
    const decay = getDecay(round);
    const disclaimer = getRoundCopy(COPY.disclaimer, round);

    if (isLoading) {
        return <LoadingState round={round} />;
    }

    if (!excuse) return null;

    return (
        <div className="excuse-section" id="excuse-display">
            <AttemptCounter round={round} />

            <div className="excuse-display-row">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={`excuse-${round}`}
                        className="excuse-card"
                        initial={{ opacity: 0, y: 12 }}
                        animate={{
                            opacity: 1,
                            y: decay.y,
                            rotate: decay.rotate,
                        }}
                        transition={TIRED_SPRING}
                        style={{
                            borderLeftWidth: `${decay.borderWidth}px`,
                            borderLeftColor: decay.borderWidth > 0 ? '#1a1a1a' : 'transparent',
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
                            <ExcuseText text={excuse} round={round} />
                        </motion.p>

                        <p className="excuse-card__disclaimer">
                            ⚠️ {disclaimer}
                        </p>
                    </motion.div>
                </AnimatePresence>

                <CommentBubble round={round} />
            </div>

            <div className="excuse-actions">
                <CopyButton text={excuse} round={round} />
            </div>
        </div>
    );
}
