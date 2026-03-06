import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import Header from './components/Header';
import CookieBanner from './components/CookieBanner';
import ScenarioSelector from './components/ScenarioSelector';
import ExcuseDisplay from './components/ExcuseDisplay';
import RegenerateButton from './components/RegenerateButton';
import Footer from './components/Footer';
import { generateExcuse } from './api/generateExcuse';
import COPY, { getRoundCopy } from './data/COPY';

const LAST_EDITED = [
  'last edited just now',
  'last edited just now',
  'last edited a while ago',
  'last edited a while ago',
  'last edited god knows when',
  'last edited god knows when',
];

const TIRED_SPRING = { type: 'spring', stiffness: 40, damping: 20 };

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

  const lastEdited = getRoundCopy(LAST_EDITED, round);
  const lastEditedClass =
    round >= 4 ? 'last-edited--dim' :
      round >= 2 ? 'last-edited--warm' : '';

  // Vignette intensity per round
  const vignetteOpacity =
    round >= 5 ? 0.14 :
      round >= 4 ? 0.08 :
        round >= 3 ? 0.05 : 0;

  // Toolbar decay
  const toolbarOpacity =
    round >= 5 ? 0 :
      round >= 4 ? 0.2 : 0.35;

  const showFullToolbar = round < 4;

  // Title decay
  const titleOpacity = round >= 5 ? 0.5 : 1;

  return (
    <>
      {/* Corner vignette overlay */}
      <motion.div
        style={{
          position: 'fixed',
          inset: 0,
          pointerEvents: 'none',
          zIndex: 9997,
          background: `
            radial-gradient(ellipse at top left, rgba(0,0,0,${vignetteOpacity}) 0%, transparent 50%),
            radial-gradient(ellipse at top right, rgba(0,0,0,${vignetteOpacity}) 0%, transparent 50%),
            radial-gradient(ellipse at bottom left, rgba(0,0,0,${vignetteOpacity * 0.7}) 0%, transparent 50%),
            radial-gradient(ellipse at bottom right, rgba(0,0,0,${vignetteOpacity * 0.7}) 0%, transparent 50%)
          `,
        }}
        animate={{ opacity: vignetteOpacity > 0 ? 1 : 0 }}
        transition={{ duration: 1 }}
      />

      <div className="doc-wrapper">
        {/* Fake toolbar */}
        <motion.div
          className="fake-toolbar"
          animate={{ opacity: toolbarOpacity }}
          transition={TIRED_SPRING}
        >
          <span>File</span>
          {showFullToolbar && (
            <>
              <span>Edit</span>
              <span>View</span>
              <span className="fake-toolbar__sep" />
              <span>Normal text</span>
              <span className="fake-toolbar__sep" />
              <span>Crimson Pro</span>
            </>
          )}
        </motion.div>

        {/* Last edited */}
        {(currentExcuse || isLoading) && (
          <div className={`last-edited ${lastEditedClass}`}>
            {lastEdited}
          </div>
        )}

        <motion.div
          animate={{ opacity: titleOpacity }}
          transition={TIRED_SPRING}
        >
          <Header />
        </motion.div>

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
            className="animate-fade-in"
            style={{ marginBottom: 16, fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-muted)' }}
          >
            {COPY.customLoadingMessage}
          </p>
        )}

        {error && (
          <div className="excuse-section animate-fade-in">
            <p style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--accent-danger)' }}>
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
