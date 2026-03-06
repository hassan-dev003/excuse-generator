import { useState } from 'react';
import { SCENARIOS } from '../data/roundMeta';
import COPY from '../data/COPY';

// "Missed a deadline" gets yellow — no explanation
const YELLOW_ID = 'deadline';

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

    const getCounterText = () => {
        if (charCount < 100) return '';
        if (charCount >= 150) return COPY.inputLimitReached;
        return `${150 - charCount} left`;
    };

    return (
        <div className="scenario-section" id="scenario-selector">
            <p className="scenario-section__label">PICK YOUR CRISIS</p>
            <hr className="scenario-section__hr" />

            <div className="quick-picks">
                {SCENARIOS.map((s) => {
                    const isActive = selectedScenario === s.id;
                    const isDimmed = hasSelection && !isActive;
                    const isYellow = s.id === YELLOW_ID;
                    const isGhosted = s.id === 'ghosted';

                    return (
                        <button
                            key={s.id}
                            id={`scenario-${s.id}`}
                            className={`quick-pick-card ${isActive ? 'quick-pick-card--active' : ''
                                } ${isDimmed ? 'quick-pick-card--dimmed' : ''} ${isYellow ? 'quick-pick-card--yellow' : ''
                                }`}
                            onClick={() => onSelectScenario(s)}
                            disabled={disabled}
                        >
                            <span className="quick-pick-card__emoji">{s.emoji}</span>
                            {s.label}
                            {isGhosted && <span className="quick-pick-card__badge">NEW</span>}
                        </button>
                    );
                })}
            </div>

            <div className="or-divider">
                <hr className="or-divider__hr" />
                <span className="or-divider__text">OR</span>
                <hr className="or-divider__hr" />
            </div>

            <div className="custom-input-section">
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
                    <span className={`char-counter ${charCount >= 150 ? 'char-counter--warn' : ''}`}>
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
    );
}
