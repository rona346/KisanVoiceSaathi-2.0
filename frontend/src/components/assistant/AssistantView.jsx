import { useState } from 'react';
import { Header } from '../Header';
import { WelcomeCard } from '../WelcomeCard';
import { VoiceControl } from '../VoiceControl';
import { TranscriptBox } from '../TranscriptBox';
import { AdvisoryCard } from '../AdvisoryCard';
import { SampleChips } from '../SampleChips';
import { ConversationHistory } from '../ConversationHistory';
import { FarmerContextCard } from '../FarmerContextCard';
import { ActionWindowCard } from '../ActionWindowCard';
import { TRANSLATIONS } from '../../data/translations';
import { useSpeechRecognition } from '../../hooks/useSpeechRecognition';
import { useSpeechSynthesis } from '../../hooks/useSpeechSynthesis';
import { useFarmerMemory } from '../../hooks/useFarmerMemory';
import { fetchActionWindow, fetchAdvisory } from '../../services/advisoryApi';
import { buildActionWindowSpeechText } from '../../utils/actionWindowSpeech';

function buildAdvisorySpeechText(advisory, copy) {
  if (!advisory) return '';
  const title = copy.advisoryCategories?.[advisory.category] || advisory.title;
  const stepsText = Array.isArray(advisory.steps)
    ? advisory.steps.join('. ')
    : '';
  return [title, advisory.summary, stepsText].filter(Boolean).join('. ');
}

export function AssistantView({ language, onToggleLanguage }) {
  const [advisory, setAdvisory] = useState(null);
  const [advisoryWeatherRequested, setAdvisoryWeatherRequested] =
    useState(false);
  const [activeEntryId, setActiveEntryId] = useState(null);
  const [isLoadingAdvisory, setIsLoadingAdvisory] = useState(false);
  const [advisoryError, setAdvisoryError] = useState(null);
  const [actionWindow, setActionWindow] = useState(null);
  const [selectedAction, setSelectedAction] = useState(null);
  const [isLoadingActionWindow, setIsLoadingActionWindow] = useState(false);
  const [actionWindowError, setActionWindowError] = useState(null);

  const {
    consent,
    profile,
    history,
    setConsent,
    updateProfile,
    recordHistoryEntry,
    clearSavedData,
    getRequestContext,
  } = useFarmerMemory();

  const copy = TRANSLATIONS[language];

  const {
    isSupported,
    isListening,
    transcript,
    interimTranscript,
    errorType,
    setTranscript,
    startListening,
    stopListening,
    resetTranscript,
  } = useSpeechRecognition({ language });

  const {
    isSupported: isSpeechSupported,
    isSpeaking,
    speechError,
    speak,
    stop: stopSpeaking,
    clearSpeechError,
  } = useSpeechSynthesis({ language });

  const handleToggleLanguage = (nextLang) => {
    if (nextLang === language) return;
    if (isListening) {
      stopListening();
    }
    stopSpeaking();
    clearSpeechError();

    const matchedChip = TRANSLATIONS[language].chips.find(
      (chip) => chip.question === transcript
    );
    if (matchedChip) {
      const translatedChip = TRANSLATIONS[nextLang].chips.find(
        (chip) => chip.id === matchedChip.id
      );
      setTranscript(translatedChip ? translatedChip.question : '');
    } else if (transcript) {
      resetTranscript();
    }

    onToggleLanguage(nextLang);
    setAdvisory(null);
    setAdvisoryWeatherRequested(false);
    setActiveEntryId(null);
    setAdvisoryError(null);
    setActionWindow(null);
    setSelectedAction(null);
    setActionWindowError(null);
  };

  const handleToggleSpeak = () => {
    stopSpeaking();
    clearSpeechError();
    setAdvisory(null);
    setAdvisoryWeatherRequested(false);
    setActiveEntryId(null);
    setAdvisoryError(null);
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  const submitAdvisoryRequest = async (questionText) => {
    const cleaned = questionText.trim();
    if (!cleaned || isLoadingAdvisory) return;

    stopSpeaking();
    clearSpeechError();
    setIsLoadingAdvisory(true);
    setAdvisoryError(null);
    setAdvisory(null);
    setAdvisoryWeatherRequested(false);
    setActiveEntryId(null);

    try {
      const { farmer_context, recent_history } = getRequestContext();
      const weatherWasRequested = Boolean(farmer_context?.district);
      const result = await fetchAdvisory({
        question: cleaned,
        language,
        farmer_context,
        recent_history,
      });
      const entryId = Date.now();
      setActiveEntryId(entryId);
      setAdvisory(result);
      setAdvisoryWeatherRequested(weatherWasRequested);
      recordHistoryEntry({
        id: entryId,
        question: cleaned,
        advisory: result,
        language,
      });
      const speechText = buildAdvisorySpeechText(result, copy);
      speak(speechText, language);
    } catch (err) {
      setAdvisory(null);
      setAdvisoryWeatherRequested(false);
      setAdvisoryError(err?.code === 'REQUEST_TIMEOUT' ? 'timeout' : 'generic');
    } finally {
      setIsLoadingAdvisory(false);
    }
  };

  const handleSelectChip = (question) => {
    if (isListening) {
      stopListening();
    }
    stopSpeaking();
    clearSpeechError();
    setTranscript(question);
    setAdvisory(null);
    setAdvisoryWeatherRequested(false);
    setActiveEntryId(null);
    setAdvisoryError(null);
  };

  const handleClear = () => {
    stopSpeaking();
    clearSpeechError();
    resetTranscript();
    setAdvisory(null);
    setAdvisoryWeatherRequested(false);
    setActiveEntryId(null);
    setAdvisoryError(null);
  };

  const handleTranscriptChange = (value) => {
    setTranscript(value);
    if (advisory || advisoryError) {
      stopSpeaking();
      clearSpeechError();
      setAdvisory(null);
      setAdvisoryWeatherRequested(false);
      setActiveEntryId(null);
      setAdvisoryError(null);
    }
  };

  const handleSubmitQuestion = () => {
    submitAdvisoryRequest(transcript || interimTranscript);
  };

  const submitActionWindowRequest = async (action) => {
    if (!action || isLoadingActionWindow) return;
    stopSpeaking();
    clearSpeechError();
    setSelectedAction(action);
    setIsLoadingActionWindow(true);
    setActionWindowError(null);
    setActionWindow(null);
    try {
      const { farmer_context } = getRequestContext();
      const result = await fetchActionWindow({ action, language, farmer_context });
      setActionWindow(result);
      const speechText = buildActionWindowSpeechText(result, copy);
      if (speechText) {
        speak(speechText, language);
      }
    } catch (err) {
      setActionWindowError(err?.code === 'REQUEST_TIMEOUT' ? 'timeout' : 'generic');
    } finally {
      setIsLoadingActionWindow(false);
    }
  };

  const handleRepeatAdvisory = () => {
    if (!advisory) return;
    const speechText = buildAdvisorySpeechText(advisory, copy);
    speak(speechText, language);
  };

  const handleRepeatHistoryEntry = (item) => {
    const entryCopy = TRANSLATIONS[item.language] || copy;
    const speechText = buildAdvisorySpeechText(item.advisory, entryCopy);
    speak(speechText, item.language);
  };

  const handleAskAnotherQuestion = () => {
    if (isListening) {
      stopListening();
    }
    stopSpeaking();
    clearSpeechError();
    resetTranscript();
    setAdvisory(null);
    setAdvisoryWeatherRequested(false);
    setActiveEntryId(null);
    setAdvisoryError(null);
  };

  const previousHistory = history.filter((item) => item.id !== activeEntryId);

  return (
    <div className="app-shell">
      <div className="app-container">
        <Header
          appName={copy.appName}
          tagline={copy.tagline}
          language={language}
          onToggleLanguage={handleToggleLanguage}
          backHref="#/"
          backLabel={copy.website?.nav?.backToWebsite}
        />

        <main className="app-main">
          <WelcomeCard
            title={copy.welcomeTitle}
            message={copy.welcomeMessage}
          />

          <div className="assistant-grid">
            <div className="assistant-input-studio">
              <VoiceControl
                isSupported={isSupported}
                isListening={isListening}
                isSpeaking={isSpeaking}
                errorType={errorType}
                copy={copy}
                onToggleSpeak={handleToggleSpeak}
              />

              <TranscriptBox
                transcript={transcript}
                interimTranscript={interimTranscript}
                isListening={isListening}
                isSubmitting={isLoadingAdvisory}
                copy={copy}
                onChangeTranscript={handleTranscriptChange}
                onClear={handleClear}
                onSubmitQuestion={handleSubmitQuestion}
              />
            </div>

            <AdvisoryCard
              advisory={advisory}
              isLoading={isLoadingAdvisory}
              error={advisoryError}
              hasWeatherDistrict={advisoryWeatherRequested}
              isLoadingWeather={Boolean(consent && profile.district.trim())}
              isSpeechSupported={isSpeechSupported}
              isSpeaking={isSpeaking}
              speechError={speechError}
              copy={copy}
              onRepeat={handleRepeatAdvisory}
              onStopSpeaking={stopSpeaking}
              onAskAnother={handleAskAnotherQuestion}
              onRetry={handleSubmitQuestion}
            />

            {!advisory && !isLoadingAdvisory && !advisoryError && copy.assistantEmpty && (
              <section
                className="advisory-empty-state"
                aria-label={copy.assistantEmpty.title}
              >
                <div className="advisory-empty-header">
                  <span className="advisory-empty-badge">
                    {copy.assistantEmpty.badge}
                  </span>
                  <h2 className="advisory-empty-title">
                    {copy.assistantEmpty.title}
                  </h2>
                </div>
                <p className="advisory-empty-subtitle">
                  {copy.assistantEmpty.subtitle}
                </p>
                <ul className="advisory-empty-list">
                  {copy.assistantEmpty.points.map((point, index) => (
                    <li key={index}>{point}</li>
                  ))}
                </ul>
              </section>
            )}

            <SampleChips
              title={copy.chipsTitle}
              chips={copy.chips}
              activeQuestion={transcript}
              onSelectChip={handleSelectChip}
            />

            <ActionWindowCard
              result={actionWindow}
              selectedAction={selectedAction}
              isLoading={isLoadingActionWindow}
              error={actionWindowError}
              copy={copy}
              onSelectAction={submitActionWindowRequest}
              onRetry={() => submitActionWindowRequest(selectedAction)}
              isSpeechSupported={isSpeechSupported}
              isSpeaking={isSpeaking}
              onSpeak={() => {
                const speechText = buildActionWindowSpeechText(actionWindow, copy);
                if (speechText) {
                  stopSpeaking();
                  clearSpeechError();
                  speak(speechText, language);
                }
              }}
              onStopSpeaking={stopSpeaking}
            />

            <aside
              className="assistant-rail"
              aria-label={copy.farmerMemory?.title}
            >
              <FarmerContextCard
                consent={consent}
                profile={profile}
                copy={copy}
                onToggleConsent={setConsent}
                onChangeProfile={updateProfile}
                onClearSavedData={clearSavedData}
              />

              <ConversationHistory
                entries={previousHistory}
                consent={consent}
                copy={copy}
                allTranslations={TRANSLATIONS}
                isSpeechSupported={isSpeechSupported}
                onRepeatEntry={handleRepeatHistoryEntry}
              />
            </aside>
          </div>
        </main>
      </div>
    </div>
  );
}
