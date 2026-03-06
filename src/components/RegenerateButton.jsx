import Tippy from '@tippyjs/react';
import { motion } from 'framer-motion';
import COPY, { getRoundCopy } from '../data/COPY';

const TIRED_SPRING = { type: 'spring', stiffness: 40, damping: 20 };

const BUTTON_DECAY = [
    { x: 0, y: 0, scale: 1 },      // R1
    { x: 0, y: 0, scale: 1 },      // R2
    { x: 0, y: 0, scale: 1 },      // R3
    { x: 8, y: 0, scale: 1 },      // R4
    { x: 14, y: 0, scale: 0.95 },   // R5
    { x: 36, y: 8, scale: 0.9 },    // R6+
];

export default function RegenerateButton({ round, onClick, disabled }) {
    const nextRound = round + 1;
    const label = getRoundCopy(COPY.regenButton, nextRound);
    const decay = BUTTON_DECAY[Math.min(round, BUTTON_DECAY.length - 1)];
    const showWarning = round >= 4;
    const isRound6 = round >= 5;

    const button = (
        <motion.button
            className="regenerate-btn"
            onClick={onClick}
            disabled={disabled}
            id="regenerate-btn"
            animate={{
                x: decay.x,
                y: decay.y,
                scale: decay.scale,
            }}
            transition={isRound6
                ? { duration: 0.6, delay: 0.4, ease: 'easeOut' }
                : TIRED_SPRING
            }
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
