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
    historyEmptyMsg:
      'अभी इस सत्र में कोई पिछली बातचीत नहीं है। सवाल पूछने के बाद आपके पिछले जवाब यहाँ दिखेंगे।',
    savedHistoryEmptyMsg:
      'अभी आपके डिवाइस पर कोई सहेजी गई बातचीत नहीं है। सहमति चालू होने पर पिछली 3 बातचीत यहाँ दिखेंगी।',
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
    assistantEmpty: {
      badge: 'कृषि सलाह पैनल',
      title: 'आपकी फसल सलाह यहाँ दिखेगी',
      subtitle:
        'बाईं ओर माइक से बोलें, अपना सवाल लिखें या नीचे दिए उदाहरण सवालों में से एक चुनें।',
      points: [
        'फसल स्वास्थ्य, सिंचाई, मिट्टी और मौसम के स्पष्ट, व्यावहारिक कदम',
        'सहमति चालू होने पर आपके ज़िले का लाइव Open-Meteo मौसम संदर्भ',
        'सलाह तैयार होने पर हिंदी या अंग्रेज़ी में ऑडियो सुनने की सुविधा',
      ],
    },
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
        'आपकी सहमति के बिना खेत का विवरण सहेजा नहीं जाता। आपके भेजे गए सवाल और वैकल्पिक संदर्भ को सलाह देने के लिए बाहरी AI सेवा (Google Gemini / OpenRouter) पर प्रोसेस किया जाता है। फ़ोन, आधार या सटीक लोकेशन नहीं ली जाती।',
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
    actionWindow: {
      title: 'मौसम-सुरक्षित कार्य समय',
      subtitle: 'खेत का काम चुनें और अगले तीन दिनों के मौसम के आधार पर सुरक्षित निर्णय देखें।',
      actionSelectorLabel: 'खेत का कार्य चुनें',
      loading: 'मौसम के आधार पर कार्य समय जाँचा जा रहा है...',
      error: 'कार्य समय नहीं मिल पाया। कृपया दोबारा कोशिश करें।',
      timeoutError: 'कार्य समय जाँचने में अधिक समय लगा। कृपया दोबारा कोशिश करें।',
      resultTitle: 'मौसम आधारित निर्णय',
      recommendedDateLabel: 'सुझाई गई तारीख',
      noRecommendedDate: 'उपलब्ध तीन-दिन के पूर्वानुमान में कोई उपयुक्त तारीख नहीं है।',
      explanationLabel: 'AI स्पष्टीकरण',
      evidenceLabel: 'निर्णय का आधार',
      speakResultBtn: 'मार्गदर्शन सुनें',
      safetyNotice: 'निर्धारित सुरक्षा जांचों का पालन करें। किसी भी व्याख्या से रसायन की मात्रा, मिश्रण अनुपात या उत्पाद की सिफारिश न लें।',
      weatherUnavailable: 'लाइव मौसम उपलब्ध नहीं है। कृपया स्थानीय मौसम और खेत की स्थिति जाँचकर ही कोई कार्य करें।',
      decisionLabels: {
        proceed_with_check: 'जाँच के साथ आगे बढ़ें',
        wait: 'प्रतीक्षा करें',
        avoid: 'टालें',
        inspect_first: 'पहले जाँचें',
        weather_unavailable: 'मौसम उपलब्ध नहीं',
      },
      actions: [
        { id: 'irrigation', icon: '💧', label: 'सिंचाई', hint: 'पानी देने का सुरक्षित समय' },
        { id: 'spraying', icon: '🌿', label: 'छिड़काव', hint: 'बारिश और हवा का जोखिम' },
        { id: 'sowing', icon: '🌱', label: 'बुवाई', hint: 'खेत और मौसम की जाँच' },
        { id: 'harvesting', icon: '🌾', label: 'कटाई', hint: 'बारिश और भंडारण जोखिम' },
        { id: 'fertilizer_application', icon: '🧪', label: 'उर्वरक', hint: 'लेबल और मिट्टी जाँच के साथ' },
      ],
      ruleCodes: {
        ACTION_IRRIGATION: 'सिंचाई कार्य चुना गया', ACTION_SPRAYING: 'छिड़काव कार्य चुना गया', ACTION_SOWING: 'बुवाई कार्य चुना गया', ACTION_HARVESTING: 'कटाई कार्य चुना गया', ACTION_FERTILIZER_APPLICATION: 'उर्वरक कार्य चुना गया',
        CHECK_SOIL_MOISTURE: 'मिट्टी की नमी जाँचें', MODERATE_RAIN_RISK: 'बारिश की मध्यम संभावना', CHECK_LABEL_AND_KVK: 'पंजीकृत उत्पाद लेबल और KVK की सलाह जाँचें', CHECK_SOIL_AND_SEEDBED: 'मिट्टी और बीज-क्यारी जाँचें', TEMPERATURE_EXTREME: 'तापमान की स्थिति जाँचें', CHECK_CROP_MATURITY_AND_STORAGE: 'फसल की परिपक्वता और भंडारण जाँचें', CHECK_SOIL_TEST_AND_LABEL: 'मिट्टी जाँच और उत्पाद लेबल देखें', RAIN_PROBABILITY_HIGH: 'बारिश की संभावना अधिक है', FORECAST_RAIN_HIGH: 'अनुमानित वर्षा अधिक है', CURRENT_PRECIPITATION: 'अभी वर्षा हो रही है', WIND_HIGH: 'हवा तेज़ है', WAIT_FOR_EARLIEST_ELIGIBLE_DATE: 'अगली उपयुक्त तारीख चुनी गई', NO_ELIGIBLE_DATE: 'कोई उपयुक्त तारीख नहीं मिली', WEATHER_UNAVAILABLE: 'मौसम डेटा उपलब्ध नहीं है',
      },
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
    website: {
      nav: {
        brandTitle: 'किसान वॉइस साथी',
        edition: '2.0',
        home: 'होम',
        features: 'सुविधाएँ',
        howItWorks: 'कैसे काम करता है',
        about: 'परिचय व सुरक्षा',
        faq: 'सामान्य प्रश्न',
        tryAssistant: 'सहायक खोलें',
        backToWebsite: '← वेबसाइट पर वापस जाएँ',
      },
      hero: {
        eyebrow: 'आवाज़-आधारित कृषि सलाह • हिंदी और अंग्रेज़ी',
        title: 'अपनी आवाज़ में पाएँ मौसम-आधारित और व्यावहारिक फसल सलाह',
        subtitle:
          'किसान वॉइस साथी 2.0 किसानों को बोलकर या लिखकर फसल स्वास्थ्य, सिंचाई, मिट्टी और मौसम से जुड़े सवाल पूछने की सुविधा देता है—बिना लॉगिन और आपकी सहमति से सुरक्षित स्थानीय मेमोरी के साथ।',
        primaryCta: 'पहला सवाल पूछें',
        secondaryCta: 'यह कैसे काम करता है',
        trustItems: [
          'सहमति-आधारित गोपनीयता',
          'कोई लॉगिन या पासवर्ड नहीं',
          'Open-Meteo लाइव मौसम संदर्भ',
        ],
        previewLabel: 'उदाहरण सलाह झलक',
        previewCategory: 'सिंचाई सलाह',
        previewSummary:
          'मिट्टी की नमी और अगले 3 दिनों के मौसम पूर्वानुमान को ध्यान में रखकर सुबह या शाम के समय हल्की सिंचाई की योजना बनाएँ।',
        previewWeather: 'लाइव मौसम संदर्भ: Open-Meteo (ज़िला चुनने पर)',
      },
      problemSolution: {
        eyebrow: 'समस्या और समाधान',
        title: 'किसानों की वास्तविक ज़रूरतों के लिए सरल और भरोसेमंद तकनीक',
        problemTitle: 'पारंपरिक कृषि पोर्टल्स की चुनौतियाँ',
        problemPoints: [
          'अधिकांश पोर्टल अंग्रेज़ी-प्रधान और लंबे लेखों से भरे होते हैं, जिन्हें मोबाइल पर पढ़ना कठिन होता है।',
          'सामान्य सलाह में किसान के ज़िले का लाइव मौसम (तापमान, नमी, बारिश, हवा) शामिल नहीं होता।',
          'कई ऐप अनावश्यक लॉगिन, फ़ोन नंबर या व्यक्तिगत डेटा मांगते हैं।',
        ],
        solutionTitle: 'किसान वॉइस साथी 2.0 का समाधान',
        solutionPoints: [
          'हिंदी (देवनागरी) और अंग्रेज़ी में बोलकर या लिखकर सवाल पूछने की आसान सुविधा।',
          'सहमति चालू होने पर Open-Meteo से ज़िले का लाइव मौसम और 3 दिन का पूर्वानुमान सलाह में जुड़ता है।',
          'बिना खाते के तुरंत उपयोग—फ़ोन, आधार या सटीक GPS कभी नहीं लिया जाता।',
        ],
      },
      features: {
        eyebrow: 'मुख्य विशेषताएँ',
        title: 'किसान-केंद्रित और व्यावहारिक कृषि सहायता के लिए निर्मित',
        subtitle:
          'हर सुविधा सरल मोबाइल उपयोग, स्पष्ट हिंदी/अंग्रेज़ी संवाद और विश्वसनीय बैकएंड पर आधारित है।',
        items: [
          {
            id: 'voice-input',
            icon: '🎙️',
            title: 'आवाज़ से सवाल और संपादन सुविधा',
            description:
              'ब्राउज़र की Web Speech API से बोलकर सवाल पूछें, या सीधे 500 अक्षरों के बॉक्स और सैंपल सवालों से लिखें।',
          },
          {
            id: 'bilingual',
            icon: '🌐',
            title: 'हिंदी और अंग्रेज़ी भाषा समर्थन',
            description:
              'एक टैप में देवनागरी हिंदी और अंग्रेज़ी के बीच बदलें—सलाह, मौसम और पिछली बातचीत आपकी चुनी भाषा में दिखती है।',
          },
          {
            id: 'gemini-advisory',
            icon: '🌱',
            title: 'Gemini AI सलाह और सुरक्षित बैकअप',
            description:
              'Google Gemini से संरचित फसल कदम मिलते हैं, साथ ही OpenRouter और ऑफ़लाइन-सुरक्षित डेमो सलाह का बैकअप रहता है।',
          },
          {
            id: 'open-meteo',
            icon: '🌦️',
            title: 'Open-Meteo लाइव मौसम जुड़ाव',
            description:
              'राजस्थान के ज़िलों की सटीक पहचान और जियोकोडिंग से वर्तमान मौसम व 3 दिन का पूर्वानुमान (15 मिनट कैश के साथ)।',
          },
          {
            id: 'consent-memory',
            icon: '🔒',
            title: 'सहमति-आधारित खेत मेमोरी',
            description:
              'मेमोरी डिफ़ॉल्ट रूप से बंद रहती है। चालू करने पर ज़िला, फसल, मिट्टी, सिंचाई व पिछली 3 बातचीत केवल ब्राउज़र में रहती हैं।',
          },
          {
            id: 'tts-playback',
            icon: '🔊',
            title: 'बोलकर सलाह सुनने की सुविधा',
            description:
              'प्राप्त सलाह को ब्राउज़र की आवाज़ में सुनें—दोबारा सुनने और आवाज़ रोकने के स्पष्ट बटन के साथ।',
          },
        ],
      },
      howItWorks: {
        eyebrow: 'यह कैसे काम करता है',
        title: 'सवाल पूछने से लेकर स्पष्ट सलाह तक की 4-चरणीय प्रक्रिया',
        subtitle:
          'स्टेटलेस क्लाउड आर्किटेक्चर जो तेज़, सुरक्षित और पारदर्शी तरीके से काम करता है।',
        steps: [
          {
            step: '01',
            title: 'किसान का सवाल (ब्राउज़र)',
            description:
              'किसान हिंदी या अंग्रेज़ी में बोलकर या लिखकर सवाल पूछता है; सहमति होने पर खेत का विवरण और पिछली 3 बातचीत जुड़ती हैं।',
          },
          {
            step: '02',
            title: 'बैकएंड ऑर्केस्ट्रेशन (FastAPI)',
            description:
              'Cloud Run पर चलने वाला FastAPI सर्वर इनपुट की सुरक्षा जाँच करता है और ज़िला मिलने पर Open-Meteo से मौसम लाता है।',
          },
          {
            step: '03',
            title: 'AI सलाह इंजन (Gemini + बैकअप)',
            description:
              'मौसम और खेत के संदर्भ के साथ सुरक्षित प्रॉम्प्ट से सलाह बनती है; आवश्यकता पड़ने पर OpenRouter या डेमो सलाह काम आती है।',
          },
          {
            step: '04',
            title: 'संरचित और आवाज़ में जवाब',
            description:
              'किसान को स्पष्ट शीर्षक, सारांश, व्यावहारिक कदम, लाइव मौसम कार्ड और ऑडियो प्लेबैक एक साथ मिलता है।',
          },
        ],
      },
      assistantCta: {
        eyebrow: 'लाइव AI सहायक',
        title: 'हिंदी और अंग्रेज़ी में आवाज़ व टेक्स्ट के माध्यम से सहज कृषि संवाद',
        subtitle:
          'किसान बोलकर या 500 अक्षरों के संपादन-योग्य बॉक्स में लिखकर फसल, सिंचाई, मिट्टी और मौसम से जुड़े सवाल पूछ सकते हैं—और सलाह को पढ़कर सुन भी सकते हैं।',
        browserNote:
          'वॉइस इनपुट Chrome और Edge पर सर्वोत्तम काम करता है; टाइपिंग और सैंपल सवाल सभी ब्राउज़र में उपलब्ध हैं।',
      },
      about: {
        eyebrow: 'परियोजना परिचय व सुरक्षा',
        title: 'जिम्मेदार AI, किसान गोपनीयता और कृषि सुरक्षा पर केंद्रित',
        description:
          'किसान वॉइस साथी 2.0 को GDG Cloud Udaipur द्वारा Google Cloud Community Days Udaipur 2026 के अंतर्गत आयोजित Build with Gemini Mini Hackathon के लिए तैयार किया गया है, ताकि किसानों को सरल, आवाज़-प्रथम और मौसम-सचेत मार्गदर्शन मिल सके।',
        hackathonBadge: 'Build with Gemini Mini Hackathon • GDG Cloud Udaipur 2026',
        privacyTitle: 'गोपनीयता व डेटा नियंत्रण',
        privacyText:
          'सहमति डिफ़ॉल्ट रूप से बंद रहती है। कोई फ़ोन नंबर, आधार या सटीक GPS नहीं लिया जाता, और सहेजा गया डेटा एक टैप में मिटाया जा सकता है।',
        safetyTitle: 'कृषि सुरक्षा दिशानिर्देश',
        safetyText:
          'AI को रासायनिक या कीटनाशक मात्रा का अनुमान लगाने से रोका गया है। किसी भी बड़े खेत निर्णय से पहले उत्पाद लेबल जाँचें और नजदीकी कृषि विज्ञान केंद्र (KVK) से सलाह लें।',
      },
      faq: {
        eyebrow: 'अक्सर पूछे जाने वाले प्रश्न',
        title: 'किसान वॉइस साथी 2.0 के बारे में सामान्य प्रश्न',
        items: [
          {
            id: 'what-is',
            question: 'किसान वॉइस साथी क्या है?',
            answer:
              'किसान वॉइस साथी 2.0 हिंदी और अंग्रेज़ी में काम करने वाला एक आवाज़-प्रथम कृषि सलाह वेब ऐप है, जो किसानों को फसल स्वास्थ्य, सिंचाई, मिट्टी और मौसम से जुड़े व्यावहारिक कदम देता है।',
          },
          {
            id: 'how-to-ask',
            question: 'किसान खेती से जुड़े सवाल कैसे पूछ सकते हैं?',
            answer:
              'आप AI सहायक पृष्ठ पर माइक बटन दबाकर बोल सकते हैं, 500 अक्षरों के टेक्स्ट बॉक्स में अपना सवाल लिख सकते हैं, या नीचे दिए गए उदाहरण सवालों में से किसी एक पर टैप कर सकते हैं।',
          },
          {
            id: 'voice-work',
            question: 'वॉइस इंटरैक्शन कैसे काम करता है?',
            answer:
              'यह ब्राउज़र की Web Speech API से आपकी आवाज़ को संपादन-योग्य टेक्स्ट में बदलता है और जवाब मिलने पर ब्राउज़र की SpeechSynthesis सुविधा से सलाह को पढ़कर सुनाता है। यह Chrome और Edge पर सर्वोत्तम काम करता है।',
          },
          {
            id: 'languages',
            question: 'कौन-कौन सी भाषाएँ समर्थित हैं?',
            answer:
              'वेबसाइट और AI सहायक दोनों हिंदी (देवनागरी) और अंग्रेज़ी का समर्थन करते हैं। आप ऊपर दिए गए भाषा बटन से कभी भी भाषा बदल सकते हैं।',
          },
          {
            id: 'consent-data',
            question: 'किसान डेटा और सहमति (Consent) कैसे संभाली जाती है?',
            answer:
              'मेमोरी डिफ़ॉल्ट रूप से बंद रहती है। केवल आपकी सहमति चालू करने पर ज़िला, मुख्य फसलें, मिट्टी, सिंचाई और पिछली 3 बातचीत आपके ब्राउज़र के localStorage में सहेजी जाती हैं, जिन्हें आप एक टैप में मिटा सकते हैं। कोई फ़ोन, आधार या सटीक GPS नहीं लिया जाता।',
          },
          {
            id: 'cannot-answer',
            question: 'यदि सहायक किसी सवाल का जवाब न दे पाए तो किसानों को क्या करना चाहिए?',
            answer:
              'यदि विषय खेती से बाहर है या नेटवर्क की समस्या है, तो सहायक सुरक्षित संदेश या दोबारा कोशिश करने का विकल्प दिखाता है। किसी भी गंभीर फसल रोग या रासायनिक मात्रा के लिए हमेशा अपने नजदीकी कृषि विज्ञान केंद्र (KVK) से संपर्क करें।',
          },
        ],
      },
      helpContact: {
        eyebrow: 'सहायता और संपर्क',
        title: 'कृषि मार्गदर्शन और परियोजना संसाधन',
        subtitle:
          'खेत से जुड़े व्यावहारिक निर्णयों या तकनीकी जानकारी के लिए नीचे दिए गए सत्यापित माध्यमों का उपयोग करें।',
        fieldCard: {
          title: 'खेत स्तर की कृषि सहायता (KVK)',
          description:
            'कीटनाशक मात्रा, उर्वरक अनुपात और गंभीर फसल रोग की जाँच के लिए अपने नजदीकी कृषि विज्ञान केंद्र (KVK) के स्थानीय कृषि विशेषज्ञों से सलाह लें।',
        },
        assistantCard: {
          title: 'AI खेती सहायक',
          description:
            'खेती से जुड़े सवाल हिंदी या अंग्रेज़ी में पूछें और मौसम-सचेत AI मार्गदर्शन पाएं।',
          ctaLabel: 'AI सहायक खोलें',
        },
      },
      footer: {
        tagline: 'हिंदी और अंग्रेज़ी में आवाज़-प्रथम कृषि सलाह साथी',
        linksTitle: 'त्वरित लिंक',
        safetyNote:
          'कृषि सुरक्षा: किसी भी बड़े निर्णय या रासायनिक छिड़काव से पहले नजदीकी कृषि विज्ञान केंद्र (KVK) से परामर्श अवश्य लें।',
        privacyNote:
          'गोपनीयता: बिना सहमति कोई जानकारी सहेजी नहीं जाती; फ़ोन नंबर, आधार या सटीक GPS एकत्र नहीं किए जाते।',
        edition: 'किसान वॉइस साथी 2.0',
        copyright: '© 2026 किसान वॉइस साथी 2.0',
      },
    },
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
    historyEmptyMsg:
      'No prior questions in this session yet. Previous advisories will appear here as you ask more questions.',
    savedHistoryEmptyMsg:
      'No saved conversation history on this device yet. Up to 3 recent turns will appear here while consent is ON.',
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
    assistantEmpty: {
      badge: 'Advisory Results',
      title: 'Your crop advisory will appear here',
      subtitle:
        'Use the microphone, type your farming question above, or choose one of the sample questions below.',
      points: [
        'Structured, practical guidance for crop health, irrigation, soil, and weather',
        'Live Open-Meteo weather context when district consent is enabled',
        'Optional spoken audio playback in Hindi or English',
      ],
    },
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
        'Farm details are not saved without your consent. Questions and optional context you submit are processed by external AI providers (Google Gemini / OpenRouter) to generate advice. We never collect phone numbers, Aadhaar, or exact GPS.',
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
    actionWindow: {
      title: 'Weather-Safe Action Window',
      subtitle: 'Choose a farm task to see a conservative weather-screened decision for the next three days.',
      actionSelectorLabel: 'Choose a farm task',
      loading: 'Checking the weather-safe action window...',
      error: 'Could not load the action window. Please try again.',
      timeoutError: 'The action-window request took too long. Please try again.',
      resultTitle: 'Weather-based decision',
      recommendedDateLabel: 'Recommended date',
      noRecommendedDate: 'No suitable date appears in the available three-day forecast.',
      explanationLabel: 'AI explanation',
      evidenceLabel: 'Decision evidence',
      speakResultBtn: 'Listen to guidance',
      safetyNotice: 'Follow the deterministic safety checks. Do not use chemical doses, mixing ratios, or product recommendations from any explanation.',
      weatherUnavailable: 'Live weather is unavailable. Check a reliable local forecast and field conditions before taking action.',
      decisionLabels: {
        proceed_with_check: 'Proceed with checks',
        wait: 'Wait',
        avoid: 'Avoid',
        inspect_first: 'Inspect first',
        weather_unavailable: 'Weather unavailable',
      },
      actions: [
        { id: 'irrigation', icon: '💧', label: 'Irrigation', hint: 'Check a safer watering window' },
        { id: 'spraying', icon: '🌿', label: 'Spraying', hint: 'Check rain and wind risk' },
        { id: 'sowing', icon: '🌱', label: 'Sowing', hint: 'Check field and weather conditions' },
        { id: 'harvesting', icon: '🌾', label: 'Harvesting', hint: 'Check rain and storage risk' },
        { id: 'fertilizer_application', icon: '🧪', label: 'Fertilizer', hint: 'Use with label and soil checks' },
      ],
      ruleCodes: {
        ACTION_IRRIGATION: 'Irrigation selected', ACTION_SPRAYING: 'Spraying selected', ACTION_SOWING: 'Sowing selected', ACTION_HARVESTING: 'Harvesting selected', ACTION_FERTILIZER_APPLICATION: 'Fertilizer application selected',
        CHECK_SOIL_MOISTURE: 'Check soil moisture', MODERATE_RAIN_RISK: 'Moderate rain risk', CHECK_LABEL_AND_KVK: 'Check the registered product label and KVK guidance', CHECK_SOIL_AND_SEEDBED: 'Check soil and seedbed conditions', TEMPERATURE_EXTREME: 'Check temperature conditions', CHECK_CROP_MATURITY_AND_STORAGE: 'Check crop maturity and storage', CHECK_SOIL_TEST_AND_LABEL: 'Check soil-test and product-label guidance', RAIN_PROBABILITY_HIGH: 'High rain probability', FORECAST_RAIN_HIGH: 'High forecast rainfall', CURRENT_PRECIPITATION: 'Current precipitation observed', WIND_HIGH: 'High wind', WAIT_FOR_EARLIEST_ELIGIBLE_DATE: 'Earliest eligible date selected', NO_ELIGIBLE_DATE: 'No eligible date found', WEATHER_UNAVAILABLE: 'Weather data unavailable',
      },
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
    website: {
      nav: {
        brandTitle: 'Kisan Voice Saathi',
        edition: '2.0',
        home: 'Home',
        features: 'Features',
        howItWorks: 'How It Works',
        about: 'About & Safety',
        faq: 'FAQ',
        tryAssistant: 'Open Assistant',
        backToWebsite: '← Back to Website',
      },
      hero: {
        eyebrow: 'Voice-First Agricultural Advisory • Hindi & English',
        title: 'Practical, Weather-Aware Crop Guidance in Your Own Voice',
        subtitle:
          'Kisan Voice Saathi 2.0 helps farmers ask crop health, irrigation, soil, and weather questions by voice or text—with zero login and consent-gated local memory.',
        primaryCta: 'Ask Your First Question',
        secondaryCta: 'See How It Works',
        trustItems: [
          'Consent-first privacy',
          'No login required',
          'Open-Meteo live weather',
        ],
        previewLabel: 'Sample Advisory Preview',
        previewCategory: 'Irrigation Advisory',
        previewSummary:
          'Plan light morning or evening irrigation based on current soil moisture and the 3-day rainfall and wind forecast for your district.',
        previewWeather: 'Live Weather Context: Open-Meteo (when district shared)',
      },
      problemSolution: {
        eyebrow: 'Problem & Solution',
        title: 'Built Around Real Farmer Accessibility Needs',
        problemTitle: 'Barriers in Traditional Portals',
        problemPoints: [
          'Most agricultural portals are English-heavy and text-dense, making mobile navigation difficult.',
          'Generic advisories ignore local district weather conditions such as wind, rainfall probability, and temperature.',
          'Many platforms require mandatory accounts, phone numbers, or invasive personal tracking.',
        ],
        solutionTitle: 'The Kisan Voice Saathi 2.0 Approach',
        solutionPoints: [
          'Speak or type naturally in Hindi (Devanagari) or English with a clean, mobile-friendly interface.',
          'Automatically grounds responses in live Open-Meteo current conditions and a 3-day forecast when district consent is enabled.',
          'Works immediately with no account—never collecting phone numbers, Aadhaar, or exact GPS coordinates.',
        ],
      },
      features: {
        eyebrow: 'Core Features',
        title: 'Six Implemented Capabilities for Reliable Field Guidance',
        subtitle:
          'Designed for clarity, bilingual accessibility, and resilient cloud orchestration.',
        items: [
          {
            id: 'voice-input',
            icon: '🎙️',
            title: 'Voice-First Input & Editable Fallback',
            description:
              'Speak via the browser Web Speech API or type directly in an editable 500-character box with quick-fill sample chips.',
          },
          {
            id: 'bilingual',
            icon: '🌐',
            title: 'Hindi (Devanagari) & English Support',
            description:
              'Switch instantaneously between Hindi and English with localized UI labels, prompts, weather cards, and conversation history.',
          },
          {
            id: 'gemini-advisory',
            icon: '🌱',
            title: 'Gemini Advisory & Resilient Fallback',
            description:
              'Primary reasoning via Google Gemini produces structured steps, backed by OpenRouter and deterministic demo fallbacks.',
          },
          {
            id: 'open-meteo',
            icon: '🌦️',
            title: 'Open-Meteo Weather Intelligence',
            description:
              'Deterministic Rajasthan district lookup and geocoding fallback deliver current weather and 3-day forecasts with a 15-minute TTL cache.',
          },
          {
            id: 'consent-memory',
            icon: '🔒',
            title: 'Consent-Based Farm Memory',
            description:
              'Memory is OFF by default. When enabled, optional farm profile and up to 3 recent turns stay in browser localStorage with one-tap deletion.',
          },
          {
            id: 'tts-playback',
            icon: '🔊',
            title: 'Spoken Advisory Playback',
            description:
              'Listen to advisories aloud via browser SpeechSynthesis with dedicated Repeat and Stop controls.',
          },
        ],
      },
      howItWorks: {
        eyebrow: 'How It Works',
        title: 'Four-Step Stateless Architecture from Question to Guidance',
        subtitle:
          'Every request is validated, weather-enriched when consented, and returned as structured, speakable advice.',
        steps: [
          {
            step: '01',
            title: 'Farmer Question (Browser)',
            description:
              'The farmer speaks or types in Hindi or English; only if consent is ON are farm profile and up to 3 recent turns included.',
          },
          {
            step: '02',
            title: 'Backend Orchestration (FastAPI)',
            description:
              'The Cloud Run FastAPI service enforces payload/rate limits and fetches Open-Meteo weather when a district is provided.',
          },
          {
            step: '03',
            title: 'AI Advisory Engine (Gemini + Fallbacks)',
            description:
              'Prompts treat farm and weather context as untrusted reference data with chemical-dosage guardrails, falling back to OpenRouter or deterministic advice if needed.',
          },
          {
            step: '04',
            title: 'Structured & Spoken Response',
            description:
              'The frontend renders categorized steps alongside the live weather panel and reads the advisory aloud via SpeechSynthesis.',
          },
        ],
      },
      assistantCta: {
        eyebrow: 'Live AI Assistant',
        title: 'Voice and Text Agricultural Guidance in Hindi & English',
        subtitle:
          'Farmers can ask crop, irrigation, soil, and weather questions by speaking or typing in an editable 500-character box, with spoken audio playback of the structured advisory.',
        browserNote:
          'Voice recognition works best in Google Chrome and Microsoft Edge over HTTPS; typing and sample chips work in all browsers.',
      },
      about: {
        eyebrow: 'About, Privacy & Safety',
        title: 'Built for Responsible, Farmer-First Agricultural Guidance',
        description:
          'Kisan Voice Saathi 2.0 was built for the Build with Gemini Mini Hackathon, presented by GDG Cloud Udaipur as part of Google Cloud Community Days Udaipur 2026, to make weather-aware agricultural guidance accessible in a farmer’s own language.',
        hackathonBadge: 'Build with Gemini Mini Hackathon • GDG Cloud Udaipur 2026',
        privacyTitle: 'Privacy & Data Control',
        privacyText:
          'Consent defaults to OFF. No phone numbers, Aadhaar, or exact GPS coordinates are collected, and saved browser data can be deleted in one tap.',
        safetyTitle: 'Agronomic Safety Guardrails',
        safetyText:
          'AI prompts prohibit inventing chemical or pesticide dosages. Farmers should always verify registered product labels and consult their local Krishi Vigyan Kendra (KVK) before major field actions.',
      },
      faq: {
        eyebrow: 'Frequently Asked Questions',
        title: 'Common Questions About Kisan Voice Saathi 2.0',
        items: [
          {
            id: 'what-is',
            question: 'What is Kisan Voice Saathi?',
            answer:
              'Kisan Voice Saathi 2.0 is a voice-first, bilingual agricultural advisory web application designed to help farmers get structured, weather-aware guidance on crop health, irrigation, soil, and weather.',
          },
          {
            id: 'how-to-ask',
            question: 'How can farmers ask farming questions?',
            answer:
              'On the AI Assistant page, farmers can tap the microphone button to speak, type directly into the editable 500-character question box, or select one of the quick-fill sample questions.',
          },
          {
            id: 'voice-work',
            question: 'How does voice interaction work?',
            answer:
              'Speech input uses the browser Web Speech API (SpeechRecognition) to transcribe voice into editable text, and spoken responses use browser SpeechSynthesis with Repeat and Stop controls. Voice recognition works best in Google Chrome and Microsoft Edge over HTTPS.',
          },
          {
            id: 'languages',
            question: 'Which languages are supported?',
            answer:
              'Both the product website and the AI Assistant support Hindi (Devanagari) and English. You can switch languages anytime from the top navigation bar.',
          },
          {
            id: 'consent-data',
            question: 'How is farmer data and consent handled?',
            answer:
              'Farmer memory is OFF by default. Only when consent is explicitly enabled are district, primary crops, soil type, irrigation source, and up to 3 recent turns saved in browser localStorage—with one-tap Clear Saved Data deletion. No phone numbers, Aadhaar, or exact GPS coordinates are collected.',
          },
          {
            id: 'cannot-answer',
            question: 'What should farmers do if the assistant cannot answer?',
            answer:
              'For out-of-scope topics or temporary connection issues, the assistant displays a clear guidance or retry option. For urgent crop diseases, registered chemical dosages, or major field decisions, always consult your local Krishi Vigyan Kendra (KVK).',
          },
        ],
      },
      helpContact: {
        eyebrow: 'Help & Contact',
        title: 'Field Support & Project Resources',
        subtitle:
          'Use the verified resources below for agricultural guidance or project documentation.',
        fieldCard: {
          title: 'Field-Level Agricultural Support (KVK)',
          description:
            'Consult local agricultural experts at your nearest Krishi Vigyan Kendra (KVK) for pesticide dosage, fertilizer ratio guidance, and serious crop disease evaluation.',
        },
        assistantCard: {
          title: 'AI Farming Assistant',
          description:
            'Ask farming questions in Hindi or English and receive weather-aware AI guidance.',
          ctaLabel: 'Open AI Assistant',
        },
      },
      footer: {
        tagline: 'Voice-first agricultural advisory companion in Hindi & English',
        linksTitle: 'Quick Links',
        safetyNote:
          'Agronomic Safety: Always verify product labels and consult your local Krishi Vigyan Kendra (KVK) before major field actions.',
        privacyNote:
          'Privacy: Nothing is saved without consent; no phone numbers, Aadhaar, or exact GPS are collected.',
        edition: 'Kisan Voice Saathi 2.0',
        copyright: '© 2026 Kisan Voice Saathi 2.0',
      },
    },
  },
};
