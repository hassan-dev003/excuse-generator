import { ROUND_META } from '../data/roundMeta';

export default function RegenerateButton({ round, onClick, disabled }) {
    const nextRound = Math.min(round + 1, ROUND_META.length - 1);
    const meta = ROUND_META[nextRound];

    return (
        <button
            className="regenerate-btn"
            onClick={onClick}
            disabled={disabled}
            id="regenerate-btn"
        >
            {meta.btn}
        </button>
    );
}
