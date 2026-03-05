import Tippy from '@tippyjs/react';
import { motion } from 'framer-motion';
import COPY, { getRoundCopy } from '../data/COPY';

const TIRED_SPRING = { type: 'spring', stiffness: 40, damping: 20 };

const BUTTON_DECAY = [
    { x: 0, scale: 1 },
    { x: 0, scale: 1 },
    { x: 4, scale: 1 },
    { x: 10, scale: 0.95 },
    { x: 18, scale: 0.92 },
    { x: 28, scale: 0.88 },
];

export default function RegenerateButton({ round, onClick, disabled }) {
    const nextRound = round + 1;
    const label = getRoundCopy(COPY.regenButton, nextRound);
    const decay = BUTTON_DECAY[Math.min(round, BUTTON_DECAY.length - 1)];
    const showWarning = round >= 4;

    const button = (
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
            {label}
        </motion.button>
    );

    if (showWarning) {
        return (
            <Tippy
                content="are you sure"
                placement="top"
                arrow={false}
                className="tippy-plain"
                delay={[300, 0]}
            >
                <span>{button}</span>
            </Tippy>
        );
    }

    return button;
}
