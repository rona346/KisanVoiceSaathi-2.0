import { useState } from 'react';
import { Header } from './components/Header';
import { WelcomeCard } from './components/WelcomeCard';
import { VoiceControl } from './components/VoiceControl';
import { TranscriptBox } from './components/TranscriptBox';
import { AdvisoryCard } from './components/AdvisoryCard';
import { SampleChips } from './components/SampleChips';
import { ConversationHistory } from './components/ConversationHistory';
import { FarmerContextCard } from './components/FarmerContextCard';
import { TRANSLATIONS } from './data/translations';
import { useSpeechRecognition } from './hooks/useSpeechRecognition';
import { useSpeechSynthesis } from './hooks/useSpeechSynthesis';
import { useFarmerMemory } from './hooks/useFarmerMemory';
import { fetchAdvisory } from './services/advisoryApi';
import './App.css';

function buildAdvisorySpeechText(advisory, copy) {
  if (!advisory) return '';
  const title = copy.advisoryCategories?.[advisory.category] || advisory.title;
  const stepsText = Array.isArray(advisory.steps)
    ? advisory.steps.join('. ')
    : '';
  return [title, advisory.summary, stepsText].filter(Boolean).join('. ');
}

export default function App() {
  const [language, setLanguage] = useState('hi');
  const [advisory, setAdvisory] = useState(null);
  const [activeEntryId, setActiveEntryId] = useState(null);
  const [isLoadingAdvisory, setIsLoadingAdvisory] = useState(false);
  const [advisoryError, setAdvisoryError] = useState(null);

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

    setLanguage(nextLang);
    setAdvisory(null);
    setActiveEntryId(null);
    setAdvisoryError(null);
  };

  const handleToggleSpeak = () => {
    stopSpeaking();
    clearSpeechError();
    setAdvisory(null);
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
    if (!cleaned) return;

    stopSpeaking();
    clearSpeechError();
    setIsLoadingAdvisory(true);
    setAdvisoryError(null);
    setAdvisory(null);
    setActiveEntryId(null);

    try {
      const { farmer_context, recent_history } = getRequestContext();
      const result = await fetchAdvisory({
        question: cleaned,
        language,
        farmer_context,
        recent_history,
      });
      const entryId = Date.now();
      setActiveEntryId(entryId);
      setAdvisory(result);
      recordHistoryEntry({
        id: entryId,
        question: cleaned,
        advisory: result,
        language,
      });
      const speechText = buildAdvisorySpeechText(result, copy);
      speak(speechText, language);
    } catch (err) {
      setAdvisoryError(err.message || 'Request failed');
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
    setActiveEntryId(null);
    setAdvisoryError(null);
  };

  const handleClear = () => {
    stopSpeaking();
    clearSpeechError();
    resetTranscript();
    setAdvisory(null);
    setActiveEntryId(null);
    setAdvisoryError(null);
  };

  const handleTranscriptChange = (value) => {
    setTranscript(value);
    if (advisory || advisoryError) {
      stopSpeaking();
      clearSpeechError();
      setAdvisory(null);
      setActiveEntryId(null);
      setAdvisoryError(null);
    }
  };

  const handleSubmitQuestion = () => {
    submitAdvisoryRequest(transcript || interimTranscript);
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
        />

        <main className="app-main">
          <WelcomeCard
            title={copy.welcomeTitle}
            message={copy.welcomeMessage}
          />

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

          <AdvisoryCard
            advisory={advisory}
            isLoading={isLoadingAdvisory}
            error={advisoryError}
            isSpeechSupported={isSpeechSupported}
            isSpeaking={isSpeaking}
            speechError={speechError}
            copy={copy}
            onRepeat={handleRepeatAdvisory}
            onStopSpeaking={stopSpeaking}
            onAskAnother={handleAskAnotherQuestion}
          />

          <SampleChips
            title={copy.chipsTitle}
            chips={copy.chips}
            activeQuestion={transcript}
            onSelectChip={handleSelectChip}
          />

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
            copy={copy}
            isSpeechSupported={isSpeechSupported}
            onRepeatEntry={handleRepeatHistoryEntry}
          />
        </main>
      </div>
    </div>
  );
}
