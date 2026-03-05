import { motion } from 'framer-motion';
import { ROUND_META } from '../data/roundMeta';

const TIRED_SPRING = { type: 'spring', stiffness: 40, damping: 20 };

// Button drifts right and shrinks per round
const BUTTON_DECAY = [
    { x: 0, scale: 1 },      // round 1
    { x: 0, scale: 1 },      // round 2
    { x: 4, scale: 1 },      // round 3
    { x: 10, scale: 0.95 },   // round 4
    { x: 18, scale: 0.92 },   // round 5
    { x: 28, scale: 0.88 },   // round 6+
];

export default function RegenerateButton({ round, onClick, disabled }) {
    const nextRound = Math.min(round + 1, ROUND_META.length - 1);
    const meta = ROUND_META[nextRound];
    const decay = BUTTON_DECAY[Math.min(round, BUTTON_DECAY.length - 1)];

    return (
        <motion.button
            className="regenerate-btn"
            onClick={onClick}
            disabled={disabled}
            id="regenerate-btn"
            animate={{
                x: decay.x,
                scale: decay.scale,
            }}
            transition={TIRED_SPRING}
        >
            {meta.btn}
        </motion.button>
    );
}
