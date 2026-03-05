import { useState, useCallback } from 'react';
import Header from './components/Header';
import CookieBanner from './components/CookieBanner';
import ScenarioSelector from './components/ScenarioSelector';
import ExcuseDisplay from './components/ExcuseDisplay';
import RegenerateButton from './components/RegenerateButton';
import Footer from './components/Footer';
import { generateExcuse } from './api/generateExcuse';

export default function App() {
  const [apiKey, setApiKey] = useState('');
  const [selectedScenario, setSelectedScenario] = useState(null);
  const [currentPrompt, setCurrentPrompt] = useState('');
  const [currentExcuse, setCurrentExcuse] = useState('');
  const [round, setRound] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [isCustom, setIsCustom] = useState(false);

  const fetchExcuse = useCallback(
    async (prompt, currentRound) => {
      if (!apiKey.trim()) {
        setError("you're gonna need an API key for this");
        return;
      }
      setIsLoading(true);
      setError('');
      try {
        const excuse = await generateExcuse({
          scenario: prompt,
          round: currentRound,
          apiKey: apiKey.trim(),
        });
        setCurrentExcuse(excuse);
      } catch (err) {
        setError(err.message || 'something broke. which is on brand honestly');
      } finally {
        setIsLoading(false);
      }
    },
    [apiKey]
  );

  const handleSelectScenario = useCallback(
    (scenario) => {
      setSelectedScenario(scenario.id);
      setCurrentPrompt(scenario.prompt);
      setRound(0);
      setCurrentExcuse('');
      setIsCustom(false);
      fetchExcuse(scenario.prompt, 0);
    },
    [fetchExcuse]
  );

  const handleCustomSubmit = useCallback(
    (text) => {
      setSelectedScenario(null);
      setCurrentPrompt(text);
      setRound(0);
      setCurrentExcuse('');
      setIsCustom(true);
      fetchExcuse(text, 0);
    },
    [fetchExcuse]
  );

  const handleRegenerate = useCallback(() => {
    const nextRound = round + 1;
    setRound(nextRound);
    setCurrentExcuse('');
    fetchExcuse(currentPrompt, nextRound);
  }, [round, currentPrompt, fetchExcuse]);

  const hasExcuse = currentExcuse || isLoading;

  return (
    <>
      <div className="container">
        <Header />

        <div className="beta-banner skew-2">
          🚧 some features are temporarily unavailable
        </div>

        <div className="api-key-section">
          <div className="api-key-wrapper">
            <input
              id="api-key-input"
              type="password"
              className="api-key-input"
              placeholder="paste your anthropic API key here..."
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
            />
          </div>
          <p
            className={`api-key-status ${apiKey.trim() ? 'api-key-status--set' : ''
              }`}
          >
            {apiKey.trim()
              ? '✓ key loaded — stored in memory only, we promise'
              : 'required to generate excuses. we won\'t save it.'}
          </p>
        </div>

        <ScenarioSelector
          selectedScenario={selectedScenario}
          onSelectScenario={handleSelectScenario}
          onCustomSubmit={handleCustomSubmit}
          disabled={isLoading}
        />

        {isCustom && isLoading && round === 0 && (
          <p
            className="app-comment animate-fade-in"
            style={{ marginBottom: 16 }}
          >
            ok reading this… give us a second
          </p>
        )}

        {error && (
          <div
            className="excuse-section animate-fade-in"
            style={{ textAlign: 'center' }}
          >
            <p
              className="excuse-card__disclaimer"
              style={{ color: 'var(--accent-wrong)', fontSize: '0.85rem' }}
            >
              {error}
            </p>
          </div>
        )}

        <ExcuseDisplay
          excuse={currentExcuse}
          round={round}
          isLoading={isLoading}
        />

        {hasExcuse && !isLoading && (
          <div className="excuse-actions animate-fade-in">
            <RegenerateButton
              round={round}
              onClick={handleRegenerate}
              disabled={isLoading}
            />
          </div>
        )}
      </div>

      <Footer />
      <CookieBanner />
    </>
  );
}
