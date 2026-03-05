import { useState } from 'react';
import { SCENARIOS } from '../data/roundMeta';

// Variant classes per card index — breaks the uniform grid on purpose
const CARD_VARIANTS = [
    '',                                         // normal
    'quick-pick-card--tall',                    // slightly taller
    'quick-pick-card--old',                     // looks older, dashed border
    'quick-pick-card--compact nudge-right',     // smaller, nudged
    'quick-pick-card--new',                     // "new" badge
];

export default function ScenarioSelector({
    selectedScenario,
    onSelectScenario,
    onCustomSubmit,
    disabled,
}) {
    const [customText, setCustomText] = useState('');

    const charCount = customText.length;
    const isOverLimit = charCount >= 150;

    const handleCustomSubmit = () => {
        if (customText.trim() && !disabled) {
            onCustomSubmit(customText.trim());
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleCustomSubmit();
        }
    };

    return (
        <div className="scenario-section" id="scenario-selector">
            <p className="scenario-section__label nudge-left">pick your crisis</p>

            <div className="quick-picks">
                {SCENARIOS.map((s, i) => (
                    <button
                        key={s.id}
                        id={`scenario-${s.id}`}
                        className={`quick-pick-card ${CARD_VARIANTS[i] || ''} ${selectedScenario === s.id ? 'quick-pick-card--active' : ''
                            }`}
                        onClick={() => onSelectScenario(s)}
                        disabled={disabled}
                    >
                        <span className="quick-pick-card__emoji">{s.emoji}</span>
                        {s.label}
                    </button>
                ))}
            </div>

            <div className="custom-input-section">
                <div className="custom-input-divider">
                    <span className="custom-input-divider__line" />
                    <span className="custom-input-divider__text">or</span>
                    <span className="custom-input-divider__line" />
                </div>

                <div className="custom-input-wrapper">
                    <textarea
                        id="custom-input"
                        className="custom-input"
                        placeholder="explain your situation… briefly please"
                        value={customText}
                        onChange={(e) => setCustomText(e.target.value)}
                        onKeyDown={handleKeyDown}
                        maxLength={300}
                        disabled={disabled}
                    />
                    <div className="custom-input-footer">
                        <span
                            className={`char-counter ${isOverLimit ? 'char-counter--warn' : ''
                                }`}
                        >
                            {charCount > 0
                                ? isOverLimit
                                    ? "that's enough detail"
                                    : `${charCount}/300`
                                : ''}
                        </span>
                        <button
                            className="custom-submit-btn"
                            onClick={handleCustomSubmit}
                            disabled={!customText.trim() || disabled}
                            id="custom-submit-btn"
                        >
                            generate
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
