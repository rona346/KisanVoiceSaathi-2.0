export const TRANSLATIONS = {
  hi: {
    appName: 'किसान वॉइस साथी',
    tagline: 'आपकी फसल का डिजिटल साथी',
    welcomeTitle: 'स्वागत है',
    welcomeMessage:
      'नमस्ते! मैं किसान वॉइस साथी हूँ। आप अपनी फसल के बारे में क्या जानना चाहते हैं?',
    micLabel: 'बोलने के लिए टैप करें',
    micSubLabel: 'माइक दबाएँ और अपना सवाल पूछें',
    listeningLabel: 'सुन रहा हूँ... रोकने के लिए टैप करें',
    listeningSubLabel: 'कृपया माइक में साफ़ बोलें',
    micHint: 'अपना सवाल हिंदी या अंग्रेज़ी में बोलें',
    voiceSectionLabel: 'आवाज़ से सवाल पूछें',
    stateIdle: 'स्थिति: तैयार',
    stateListening: 'स्थिति: सुन रहा हूँ...',
    stateSpeaking: 'स्थिति: सलाह पढ़ी जा रही है...',
    repeatBtn: 'दोबारा सुनें',
    stopAudioBtn: 'आवाज़ रोकें',
    askAnotherBtn: 'नया सवाल पूछें',
    retryBtn: 'दोबारा कोशिश करें',
    historyTitle: 'पिछली बातचीत (इस सत्र का इतिहास)',
    savedHistoryTitle: 'पिछली बातचीत (आपके डिवाइस पर सहेजी गई)',
    historyQuestionLabel: 'सवाल:',
    ttsUnsupportedMsg:
      'इस ब्राउज़र में आवाज़ में सलाह पढ़ने (Text-to-Speech) की सुविधा उपलब्ध नहीं है। आप नीचे लिखी सलाह पढ़ सकते हैं।',
    ttsNoVoiceMsg:
      'इस ब्राउज़र में हिंदी आवाज़ उपलब्ध नहीं है, इसलिए सिस्टम की डिफ़ॉल्ट आवाज़ का उपयोग किया जा रहा है।',
    ttsErrorMsg:
      'सलाह को आवाज़ में चलाने में समस्या आई। आप नीचे लिखी सलाह पढ़ सकते हैं।',
    transcriptTitle: 'आपका सवाल (पहचानी गई आवाज़)',
    transcriptPlaceholder:
      'यहाँ आपकी बोली गई बात दिखेगी, या आप सीधे अपना सवाल यहाँ लिख सकते हैं।',
    listeningLive: 'सुन रहा हूँ...',
    transcriptSubmitHint:
      'सवाल जाँचें और सलाह पाने के लिए नीचे "फसल सलाह देखें" दबाएँ।',
    clearBtn: 'साफ़ करें',
    processBtn: 'फसल सलाह देखें',
    advisoryLoading: 'सलाह लाई जा रही है...',
    advisoryError:
      'सर्वर से संपर्क नहीं हो पाया। कृपया सुनिश्चित करें कि बैकएंड सर्वर चल रहा है।',
    advisoryTimeoutError:
      'सलाह लाने में अधिक समय लग रहा है। कृपया कुछ देर बाद दोबारा कोशिश करें।',
    demoBadge: 'डेमो डेटा',
    demoDisclaimer:
      'डेमो डेटा: यह एक प्रारंभिक प्रोटोटाइप सलाह है। किसी भी बड़े कदम से पहले अपने नजदीकी कृषि विज्ञान केंद्र (KVK) से सलाह अवश्य लें।',
    advisoryCategories: {
      crop_health: 'फसल स्वास्थ्य सलाह',
      irrigation: 'सिंचाई सलाह',
      weather: 'मौसम आधारित सलाह',
      soil: 'मिट्टी और खाद सलाह',
      general: 'सामान्य कृषि सलाह',
      unsupported: 'असमर्थित या असंबद्ध विषय',
    },
    farmerMemory: {
      title: 'मेरे खेत की जानकारी (वैकल्पिक)',
      privacyNote:
        'आपकी सहमति के बिना कोई जानकारी सहेजी या भेजी नहीं जाती। फ़ोन, आधार या सटीक लोकेशन नहीं ली जाती।',
      consentLabel: 'बेहतर सलाह के लिए मेरे खेत का विवरण और पिछली 3 बातचीत याद रखें',
      consentOn: 'मेमोरी चालू',
      consentOff: 'मेमोरी बंद',
      districtLabel: 'ज़िला / क्षेत्र',
      districtPlaceholder: 'जैसे: उदयपुर, जयपुर',
      cropsLabel: 'मुख्य फसलें (कॉमा से अलग करें)',
      cropsPlaceholder: 'जैसे: गेहूँ, टमाटर',
      soilLabel: 'मिट्टी का प्रकार',
      irrigationLabel: 'सिंचाई का साधन',
      selectPlaceholder: 'चुनें (वैकल्पिक)',
      clearBtn: 'सहेजा गया डेटा मिटाएँ',
      clearedMsg:
        'आपका सहेजा गया डेटा मिटा दिया गया है। अब कोई जानकारी सहेजी नहीं जा रही है।',
      soilOptions: [
        { value: 'loamy', label: 'दोमट (Loamy)' },
        { value: 'black', label: 'काली (Black)' },
        { value: 'sandy', label: 'रेतीली / बलुई (Sandy)' },
        { value: 'clay', label: 'चिकनी (Clay)' },
        { value: 'other', label: 'अन्य (Other)' },
      ],
      irrigationOptions: [
        { value: 'borewell', label: 'बोरवेल / ट्यूबवेल' },
        { value: 'canal', label: 'नहर' },
        { value: 'drip', label: 'ड्रिप सिंचाई' },
        { value: 'sprinkler', label: 'स्प्रिंकलर / फव्वारा' },
        { value: 'rainfed', label: 'वर्षा आधारित' },
      ],
    },
    weatherSummary: {
      title: 'लाइव मौसम',
      sourceBadge: 'Open-Meteo',
      loadingHint: 'लाइव मौसम और फसल सलाह लाई जा रही है...',
      currentLabel: 'वर्तमान मौसम',
      forecastLabel: 'अगले 3 दिन का पूर्वानुमान',
      tempLabel: 'तापमान',
      humidityLabel: 'नमी',
      rainLabel: 'वर्षा',
      windLabel: 'हवा',
      rainProbLabel: 'बारिश संभावना',
      unavailableMsg: 'इस ज़िले के लिए अभी लाइव मौसम उपलब्ध नहीं हो पाया।',
    },
    chipsTitle: 'या इनमें से एक सवाल चुनें:',
    unsupportedMsg:
      'इस ब्राउज़र में वॉइस पहचान उपलब्ध नहीं है। कृपया Chrome या Edge ब्राउज़र का उपयोग करें, या नीचे दिए गए सैंपल सवाल चुनें।',
    permissionDeniedMsg:
      'माइक्रोफ़ोन की अनुमति नहीं मिली। कृपया ब्राउज़र सेटिंग्स में माइक की अनुमति दें, या नीचे दिए गए सैंपल सवाल चुनें।',
    genericErrorMsg:
      'आवाज़ समझने में समस्या आई। कृपया दोबारा कोशिश करें या सैंपल सवाल चुनें।',
    noSpeechMsg:
      'कोई आवाज़ सुनाई नहीं दी। कृपया माइक के पास साफ़ बोलें।',
    chips: [
      {
        id: 'crop-health',
        category: 'फसल स्वास्थ्य',
        icon: '🌱',
        question: 'मेरी फसल के पत्ते पीले पड़ रहे हैं, क्या करूँ?',
      },
      {
        id: 'irrigation',
        category: 'सिंचाई',
        icon: '💧',
        question: 'गेहूँ की फसल को अगली बार पानी कब देना चाहिए?',
      },
      {
        id: 'weather',
        category: 'मौसम',
        icon: '🌦️',
        question: 'आज और कल बारिश की संभावना है क्या?',
      },
    ],
  },
  en: {
    appName: 'Kisan Voice Saathi',
    tagline: 'Your voice-first farming assistant',
    welcomeTitle: 'Welcome',
    welcomeMessage:
      'Hello! I am Kisan Voice Saathi. What would you like to know about your crop?',
    micLabel: 'Tap to Speak',
    micSubLabel: 'Press the mic and ask your question',
    listeningLabel: 'Listening... Tap to Stop',
    listeningSubLabel: 'Speak clearly into your microphone',
    micHint: 'Speak your question about crops, water, or weather',
    voiceSectionLabel: 'Voice input',
    stateIdle: 'Status: Ready',
    stateListening: 'Status: Listening...',
    stateSpeaking: 'Status: Speaking advisory...',
    repeatBtn: 'Repeat',
    stopAudioBtn: 'Stop',
    askAnotherBtn: 'Ask Another Question',
    retryBtn: 'Try Again',
    historyTitle: 'Conversation History (This Session)',
    savedHistoryTitle: 'Saved Conversation History (On This Device)',
    historyQuestionLabel: 'Question:',
    ttsUnsupportedMsg:
      'Audio playback (Text-to-Speech) is not supported in this browser. You can read the advisory below.',
    ttsNoVoiceMsg:
      'No dedicated English voice was found in this browser; using the default system voice.',
    ttsErrorMsg:
      'Unable to play advisory audio right now. You can read the advisory below.',
    transcriptTitle: 'Recognized Speech',
    transcriptPlaceholder:
      'Your spoken question will appear here, or you can type your question directly.',
    listeningLive: 'Listening...',
    transcriptSubmitHint:
      'Review your question and tap "Get Advisory" below.',
    clearBtn: 'Clear',
    processBtn: 'Get Advisory',
    advisoryLoading: 'Fetching advisory...',
    advisoryError:
      'Could not reach the backend API. Please make sure the FastAPI server is running.',
    advisoryTimeoutError:
      'The request took too long to respond. Please try again in a moment.',
    demoBadge: 'Demo Data',
    demoDisclaimer:
      'Demo Data: This is a deterministic prototype advisory. Please consult your local Krishi Vigyan Kendra (KVK) before taking major field actions.',
    advisoryCategories: {
      crop_health: 'Crop Health Advisory',
      irrigation: 'Irrigation Advisory',
      weather: 'Weather Advisory',
      soil: 'Soil & Fertilizer Advisory',
      general: 'General Farming Advisory',
      unsupported: 'Unsupported or Unrelated Question',
    },
    farmerMemory: {
      title: 'My Farm Context (Optional)',
      privacyNote:
        'Nothing is saved or sent without your consent. We never collect phone numbers, Aadhaar, or exact GPS.',
      consentLabel:
        'Remember my farm details and last 3 questions for personalized advice',
      consentOn: 'Memory ON',
      consentOff: 'Memory OFF',
      districtLabel: 'District / Region',
      districtPlaceholder: 'e.g., Udaipur, Jaipur',
      cropsLabel: 'Primary Crops (comma-separated)',
      cropsPlaceholder: 'e.g., Wheat, Tomato',
      soilLabel: 'Soil Type',
      irrigationLabel: 'Irrigation Source',
      selectPlaceholder: 'Select (optional)',
      clearBtn: 'Clear Saved Data',
      clearedMsg:
        'Your saved data has been deleted. Nothing is being stored now.',
      soilOptions: [
        { value: 'loamy', label: 'Loamy' },
        { value: 'black', label: 'Black' },
        { value: 'sandy', label: 'Sandy' },
        { value: 'clay', label: 'Clay' },
        { value: 'other', label: 'Other' },
      ],
      irrigationOptions: [
        { value: 'borewell', label: 'Borewell / Tubewell' },
        { value: 'canal', label: 'Canal' },
        { value: 'drip', label: 'Drip Irrigation' },
        { value: 'sprinkler', label: 'Sprinkler' },
        { value: 'rainfed', label: 'Rainfed' },
      ],
    },
    weatherSummary: {
      title: 'Live Weather',
      sourceBadge: 'Open-Meteo',
      loadingHint: 'Fetching live weather and advisory...',
      currentLabel: 'Current Observed',
      forecastLabel: '3-Day Forecast',
      tempLabel: 'Temp',
      humidityLabel: 'Humidity',
      rainLabel: 'Rain',
      windLabel: 'Wind',
      rainProbLabel: 'Rain Chance',
      unavailableMsg:
        'Live weather is currently unavailable for this district.',
    },
    chipsTitle: 'Or try a sample question:',
    unsupportedMsg:
      'Browser speech recognition is not supported here. Please use Google Chrome or Microsoft Edge, or tap a sample question below.',
    permissionDeniedMsg:
      'Microphone permission was denied. Please allow microphone access in your browser settings, or tap a sample question below.',
    genericErrorMsg:
      'Could not capture speech. Please try again or tap a sample question below.',
    noSpeechMsg:
      'No speech was detected. Please tap the mic and speak clearly.',
    chips: [
      {
        id: 'crop-health',
        category: 'Crop Health',
        icon: '🌱',
        question: 'My crop leaves are turning yellow, what should I do?',
      },
      {
        id: 'irrigation',
        category: 'Irrigation',
        icon: '💧',
        question: 'When should I irrigate my wheat crop next?',
      },
      {
        id: 'weather',
        category: 'Weather',
        icon: '🌦️',
        question: 'Is there a chance of rain today and tomorrow?',
      },
    ],
  },
};
