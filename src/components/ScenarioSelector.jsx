import { useState } from 'react';
import { SCENARIOS } from '../data/roundMeta';
import COPY from '../data/COPY';

const CARD_VARIANTS = [
    '',
    'quick-pick-card--tall',
    'quick-pick-card--old',
    'quick-pick-card--compact nudge-right',
    'quick-pick-card--new',
];

export default function ScenarioSelector({
    selectedScenario,
    onSelectScenario,
    onCustomSubmit,
    disabled,
}) {
    const [customText, setCustomText] = useState('');

    const charCount = customText.length;
    const hasSelection = selectedScenario !== null;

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

    // Counter text logic: hidden until 100, counts down to 150, then stops
    const getCounterText = () => {
        if (charCount < 100) return '';
        if (charCount >= 150) return COPY.inputLimitReached;
        return `${150 - charCount} left`;
    };

    return (
        <div className="scenario-section" id="scenario-selector">
            <p className="scenario-section__label nudge-left">pick your crisis</p>

            <div className="quick-picks">
                {SCENARIOS.map((s, i) => {
                    const isActive = selectedScenario === s.id;
                    const isDimmed = hasSelection && !isActive;

                    return (
                        <button
                            key={s.id}
                            id={`scenario-${s.id}`}
                            className={`quick-pick-card ${CARD_VARIANTS[i] || ''} ${isActive ? 'quick-pick-card--active' : ''
                                } ${isDimmed ? 'quick-pick-card--dimmed' : ''}`}
                            onClick={() => onSelectScenario(s)}
                            disabled={disabled}
                        >
                            <span className="quick-pick-card__emoji">{s.emoji}</span>
                            {s.label}
                        </button>
                    );
                })}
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
                        placeholder={COPY.inputPlaceholder}
                        value={customText}
                        onChange={(e) => {
                            if (e.target.value.length <= 150) {
                                setCustomText(e.target.value);
                            }
                        }}
                        onKeyDown={handleKeyDown}
                        maxLength={150}
                        disabled={disabled}
                    />
                    <div className="custom-input-footer">
                        <span
                            className={`char-counter ${charCount >= 150 ? 'char-counter--warn' : ''}`}
                        >
                            {getCounterText()}
                        </span>
                        <button
                            className="custom-submit-btn"
                            onClick={handleCustomSubmit}
                            disabled={!customText.trim() || disabled}
                            id="custom-submit-btn"
                        >
                            {COPY.generateButton}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
