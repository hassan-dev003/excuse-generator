import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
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

  // Corner vignette kept in code but permanently disabled
  const vignetteOpacity = 0;

  return (
    <>
      {/* Vignette — kept but disabled */}
      <motion.div
        style={{
          position: 'fixed',
          inset: 0,
          pointerEvents: 'none',
          zIndex: 9997,
          background: 'none',
        }}
        animate={{ opacity: vignetteOpacity }}
        transition={{ duration: 0 }}
      />

      {/* IE6 notice */}
      <p className="ie6-notice">
        This page is best viewed in Internet Explorer 6.7 at 800×600 resolution.
      </p>

      <div className="content-frame">
        {/* The intern's comment */}
        <p className="html-comment">{'<!-- TODO: make this look better -->'}</p>

        <Header />

        {/* Marquee banner */}
        <div className="marquee-banner">
          <span className="marquee-banner__inner">
            EXCUSE GENERATOR IS LOADING PLEASE WAIT... excuse generator has loaded... EXCUSE GENERATOR IS LOADING PLEASE WAIT...
          </span>
        </div>

        <ScenarioSelector
          selectedScenario={selectedScenario}
          onSelectScenario={handleSelectScenario}
          onCustomSubmit={handleCustomSubmit}
          disabled={isLoading}
        />

        {isCustom && isLoading && round === 0 && (
          <p style={{ fontFamily: "'Courier New', monospace", fontSize: 11, marginBottom: 8 }}>
            {COPY.customLoadingMessage}
          </p>
        )}

        {error && (
          <p style={{ fontFamily: "'Courier New', monospace", fontSize: 11, color: 'red', marginBottom: 8 }}>
            {error}
          </p>
        )}

        <ExcuseDisplay
          excuse={currentExcuse}
          round={round}
          isLoading={isLoading}
        />

        {hasExcuse && !isLoading && (
          <div className="excuse-actions">
            <RegenerateButton
              round={round}
              onClick={handleRegenerate}
              disabled={isLoading}
            />
          </div>
        )}

        {/* Round 4+ warning marquee */}
        {round >= 3 && currentExcuse && (
          <div className="marquee-banner marquee-banner--warning">
            <span className="marquee-banner__inner">
              THIS EXCUSE IS NOT GUARANTEED TO WORK. USE AT OWN RISK.
            </span>
          </div>
        )}
      </div>

      <Footer />
      <CookieBanner />
    </>
  );
}
