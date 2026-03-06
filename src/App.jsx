import { useState, useCallback } from 'react';
import Header from './components/Header';
import CookieBanner from './components/CookieBanner';
import ScenarioSelector from './components/ScenarioSelector';
import ExcuseDisplay from './components/ExcuseDisplay';
import RegenerateButton from './components/RegenerateButton';
import Footer from './components/Footer';
import { generateExcuse } from './api/generateExcuse';
import COPY from './data/COPY';

export default function App() {
  const [selectedScenario, setSelectedScenario] = useState(null);
  const [currentPrompt, setCurrentPrompt] = useState('');
  const [currentExcuse, setCurrentExcuse] = useState('');
  const [round, setRound] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [isCustom, setIsCustom] = useState(false);

  const fetchExcuse = useCallback(
    async (prompt, currentRound, customInput) => {
      setIsLoading(true);
      setError('');
      try {
        const excuse = await generateExcuse({
          scenario: prompt,
          round: currentRound,
          customInput,
        });
        setCurrentExcuse(excuse);
      } catch (err) {
        const msg = err.message || '';
        if (msg.includes('429') || msg.toLowerCase().includes('rate')) {
          setError(COPY.errors.rateLimited);
        } else if (msg.toLowerCase().includes('key') || msg.includes('401')) {
          setError(COPY.errors.invalidKey);
        } else {
          setError(COPY.errors.apiFailed);
        }
      } finally {
        setIsLoading(false);
      }
    },
    []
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
      fetchExcuse(text, 0, text);
    },
    [fetchExcuse]
  );

  const handleRegenerate = useCallback(() => {
    const nextRound = round + 1;
    setRound(nextRound);
    setCurrentExcuse('');
    fetchExcuse(currentPrompt, nextRound, isCustom ? currentPrompt : undefined);
  }, [round, currentPrompt, isCustom, fetchExcuse]);

  const hasExcuse = currentExcuse || isLoading;

  return (
    <>
      <div className="container">
        <Header />

        <div className="beta-banner">
          {COPY.betaBanner}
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
            {COPY.customLoadingMessage}
          </p>
        )}

        {error && (
          <div
            className="excuse-section animate-fade-in"
            style={{ textAlign: 'left' }}
          >
            <p
              className="excuse-card__disclaimer"
              style={{ color: 'var(--error)', fontSize: '0.85rem' }}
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
