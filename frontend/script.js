
/**
 * MediBridge AI - Healthcare Communication Interface
 * Bilingual clinical translation + AI patient intake
 * Languages: English, Telugu, Hindi, Kannada
 */

document.addEventListener('DOMContentLoaded', () => {

  // ============================================================
  // 1. STATE
  // ============================================================

  const state = {
    patientName: '',
    rawAiReportText: '',
    doctorLang: 'en',
    patientLang: 'te',
    currentSpeaker: 'doctor',
    messages: [],
    activePreset: 'general',
    isAudioPlaying: false,
    intakeActive: false,
    aiPaused: false,
    intakeHistory: [],
    intakeBusy: false
  };

  const languageNames = {
    en: { name: 'English', native: 'English', code: 'en-IN' },
    te: { name: 'Telugu', native: 'తెలుగు', code: 'te-IN' },
    hi: { name: 'Hindi', native: 'हिन्दी', code: 'hi-IN' },
    kn: { name: 'Kannada', native: 'ಕನ್ನಡ', code: 'kn-IN' }
  };

  // ============================================================
  // 2. DOM ELEMENTS
  // ============================================================

  const doctorLangSelect = document.getElementById('doctorLangSelect');
  const patientLangSelect = document.getElementById('patientLangSelect');
  const swapLanguagesBtn = document.getElementById('swapLanguagesBtn');

  const activePairText = document.getElementById('activePairText');

  const doctorSpeakerBtn = document.getElementById('doctorSpeakerBtn');
  const patientSpeakerBtn = document.getElementById('patientSpeakerBtn');

  const doctorSpeakerLangTag = document.getElementById('doctorSpeakerLangTag');
  const patientSpeakerLangTag = document.getElementById('patientSpeakerLangTag');

  const sharedMicBtn = document.getElementById('sharedMicBtn');
  const micInstructionTitle = document.getElementById('micInstructionTitle');
  const composerSpeakerIcon = document.getElementById('composerSpeakerIcon');

  const messageInput = document.getElementById('messageInput');
  const messageForm = document.getElementById('messageForm');
  const quickPhrasesContainer = document.getElementById('quickPhrasesContainer');

  const patientNameInput = document.getElementById('patientNameInput');
  const clearPatientNameBtn = document.getElementById('clearPatientNameBtn');
  const conversationFeed = document.getElementById('conversationFeed');
  const messageCounter = document.getElementById('messageCounter');

  const clearConversationBtn = document.getElementById('clearConversationBtn');
  const generateReportBtn = document.getElementById('generateReportBtn');
  const startIntakeBtn = document.getElementById('startIntakeBtn');
  const pauseAIBtn = document.getElementById('pauseAIBtn');
  const resumeAIBtn = document.getElementById('resumeAIBtn');
  const aiStatusBadge = document.getElementById('aiStatusBadge');
  const aiStatusText = document.getElementById('aiStatusText');

  const clinicalReportModal = document.getElementById('clinicalReportModal');
  const closeReportModalBtn = document.getElementById('closeReportModalBtn');
  const closeReportBottomBtn = document.getElementById('closeReportBottomBtn');
  const reportLoadingIndicator = document.getElementById('reportLoadingIndicator');
  const reportErrorMessage = document.getElementById('reportErrorMessage');
  const reportErrorText = document.getElementById('reportErrorText');
  const retryReportBtn = document.getElementById('retryReportBtn');
  const clinicalReportContainer = document.getElementById('clinicalReportContainer');
  const clinicalReportContent = document.getElementById('clinicalReportContent');
  const reportVerificationCheckbox = document.getElementById('reportVerificationCheckbox');
  const reportVerification = window.MediBridgeReportVerification;
  const reportPatientNameInput = document.getElementById('reportPatientNameInput');
  const resetReportEditsBtn = document.getElementById('resetReportEditsBtn');
  const reportGeneratedDate = document.getElementById('reportGeneratedDate');
  const reportLanguagePair = document.getElementById('reportLanguagePair');
  const reportMessageCount = document.getElementById('reportMessageCount');
  const downloadPdfBtn = document.getElementById('downloadPdfBtn');
  const printReportBtn = document.getElementById('printReportBtn');

  const clearModal = document.getElementById('clearModal');
  const cancelClearBtn = document.getElementById('cancelClearBtn');
  const confirmClearBtn = document.getElementById('confirmClearBtn');

  const micModal = document.getElementById('micModal');
  const closeMicModalBtn = document.getElementById('closeMicModalBtn');
  const closeMicModalBottomBtn = document.getElementById('closeMicModalBottomBtn');

  const micActiveSpeakerDesc = document.getElementById('micActiveSpeakerDesc');
  const micSampleList = document.getElementById('micSampleList');

  const guideModal = document.getElementById('guideModal');
  const guideBtn = document.getElementById('guideBtn');
  const closeGuideModalBtn = document.getElementById('closeGuideModalBtn');
  const closeGuideBottomBtn = document.getElementById('closeGuideBottomBtn');

  const toastContainer = document.getElementById('toastContainer');

  // ============================================================
  // 3. QUICK PHRASES
  // ============================================================

  const quickPhrasesByRole = {
    doctor: [
      {
        en: 'Where does it hurt?',
        te: 'మీకు ఎక్కడ నొప్పిగా ఉంది?',
        hi: 'आपको कहाँ दर्द हो रहा है?',
        kn: 'ನಿಮಗೆ ಎಲ್ಲಿ ನೋವಾಗುತ್ತಿದೆ?'
      },
      {
        en: 'Do you have any known medical allergies?',
        te: 'మీకు ఏవైనా మందుల అలర్జీలు ఉన్నాయా?',
        hi: 'क्या आपको किसी दवा से एलर्जी है?',
        kn: 'ನಿಮಗೆ ಯಾವುದಾದರೂ ಔಷಧಿ ಅಲರ್ಜಿ ಇದೆಯೇ?'
      },
      {
        en: 'Please take a deep breath.',
        te: 'దయచేసి గట్టిగా ఊపిరి పీల్చుకోండి.',
        hi: 'कृपया गहरी सांस लें।',
        kn: 'ದಯವಿಟ್ಟು ದೀರ್ಘವಾಗಿ ಉಸಿರಾಡಿ.'
      }
    ],

    patient: [
      {
        en: 'I have severe pain in my stomach.',
        te: 'నాకు కడుపులో తీవ్రమైన నొప్పిగా ఉంది.',
        hi: 'मेरे पेट में बहुत तेज़ दर्द है।',
        kn: 'ನನ್ನ ಹೊಟ್ಟೆಯಲ್ಲಿ ತೀವ್ರ ನೋವು ಇದೆ.'
      },
      {
        en: 'I have a fever.',
        te: 'నాకు జ్వరం ఉంది.',
        hi: 'मुझे बुखार है।',
        kn: 'ನನಗೆ ಜ್ವರವಿದೆ.'
      },
      {
        en: 'I am feeling dizzy.',
        te: 'నాకు తల తిరుగుతున్నట్లు ఉంది.',
        hi: 'मुझे चक्कर आ रहे हैं।',
        kn: 'ನನಗೆ ತಲೆತಿರುಗುತ್ತಿದೆ.'
      }
    ]
  };

  // ============================================================
  // 4. GENERAL HELPERS
  // ============================================================

  function escapeHtml(text) {
    if (!text) return '';

    return String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function showToast(message, type = 'info') {
    if (!toastContainer) return;

    const toast = document.createElement('div');

    toast.className = `toast toast-${type}`;

    toast.textContent = message;

    toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';

      setTimeout(() => toast.remove(), 300);

    }, 3000);
  }

  function openModal(modal) {
    if (!modal) return;

    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeModal(modal) {
    if (!modal) return;

    modal.classList.add('hidden');
    document.body.style.overflow = '';
  }

  function scrollToBottom() {
    requestAnimationFrame(() => {
      if (conversationFeed) {
        conversationFeed.scrollTo({
          top: conversationFeed.scrollHeight,
          behavior: 'smooth'
        });
      }
    });
  }

  // ============================================================
  // 5. AUDIO PLAYBACK
  // ============================================================

  function speakText(text, langCode, buttonElement) {

    if (!('speechSynthesis' in window)) {
      showToast('Speech synthesis is not supported.', 'warning');
      return;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);

    utterance.lang = langCode || 'en-IN';
    utterance.rate = 0.9;

    const voices = window.speechSynthesis.getVoices();

    const matchedVoice = voices.find(voice =>
      voice.lang.startsWith(langCode.substring(0, 2))
    );

    if (matchedVoice) {
      utterance.voice = matchedVoice;
    }

    if (buttonElement) {
      buttonElement.classList.add('playing');
    }

    utterance.onend = () => {
      if (buttonElement) {
        buttonElement.classList.remove('playing');
      }
    };

    utterance.onerror = () => {
      if (buttonElement) {
        buttonElement.classList.remove('playing');
      }
    };

    window.speechSynthesis.speak(utterance);
  }

  // ============================================================
  // 6. CHAT MESSAGE BUILDER
  // ============================================================

  function createChatGroupElement(msg) {

    const isDoctor = msg.speaker === 'doctor';
    const isAI = msg.speaker === 'ai';

    const speakerName = isAI
      ? '🤖 MediBridge AI'
      : isDoctor
        ? '🩺 Doctor'
        : '👤 Patient';

    const sourceMeta = languageNames[msg.sourceLang];
    const targetMeta = languageNames[msg.targetLang];

    const group = document.createElement('div');

    group.className = `chat-group ${isAI ? 'ai-group' : isDoctor ? 'doctor-group' : 'patient-group'
      }`;

    group.dataset.msgId = String(msg.id);

    group.setAttribute('role', 'article');

    group.setAttribute('aria-label', `${speakerName} message`);

    const originalClass = isDoctor ? 'doctor-original' : 'patient-original';
    const translatedClass = isDoctor ? 'doctor-translated' : 'patient-translated';

    group.innerHTML = `
      <div class="chat-group-header">

        <span class="chat-speaker-badge ${isAI ? 'ai' : isDoctor ? 'doctor' : 'patient'}">
          ${speakerName}
        </span>

        <span class="chat-channel-indicator">
          ${sourceMeta.name} ➔ ${targetMeta.name}
        </span>

        <span class="chat-group-time">
          ${escapeHtml(msg.timestamp)}
        </span>

      </div>

      <div class="chat-bubble bubble-original ${originalClass}">

        <div class="bubble-meta-header">

          <span class="bubble-lang-pill">
            <span class="bubble-type-tag">Original</span>
            ${sourceMeta.name} (${sourceMeta.native})
          </span>

        </div>

        <p class="bubble-text lang-${msg.sourceLang}">
          ${escapeHtml(msg.originalText)}
        </p>

        <div class="bubble-actions-row">

          <button type="button" class="bubble-audio-btn play-original-btn">
            <span class="bubble-audio-label">Listen Original</span>
          </button>

          <button type="button" class="bubble-copy-btn copy-original-btn">
            Copy
          </button>

        </div>

      </div>

      <div class="chat-thread-connector">
        <span class="connector-line"></span>
        <span class="connector-arrow">▾</span>
        <span class="connector-line"></span>
      </div>

      <div class="chat-bubble bubble-translated ${translatedClass}">

        <div class="bubble-meta-header">

          <span class="chat-ai-badge">
            AI Translation
          </span>

          <span class="bubble-lang-pill translated-pill">
            ${targetMeta.name} (${targetMeta.native})
          </span>

        </div>

        <p class="bubble-text lang-${msg.targetLang}">
          ${escapeHtml(msg.translatedText)}
        </p>

        <div class="bubble-actions-row">

          <button type="button" class="bubble-audio-btn play-translated-btn">
            <span class="bubble-audio-label">Listen Translation</span>
          </button>

          <button type="button" class="bubble-copy-btn copy-translated-btn">
            Copy
          </button>

        </div>

      </div>
    `;

    group.querySelector('.play-original-btn').addEventListener('click', () => {
      speakText(
        msg.originalText,
        sourceMeta.code,
        group.querySelector('.play-original-btn')
      );
    });

    group.querySelector('.play-translated-btn').addEventListener('click', () => {
      speakText(
        msg.translatedText,
        targetMeta.code,
        group.querySelector('.play-translated-btn')
      );
    });

    group.querySelector('.copy-original-btn').addEventListener('click', () => {
      navigator.clipboard.writeText(msg.originalText)
        .then(() => showToast('Original text copied!', 'success'))
        .catch(() => showToast('Copy failed.', 'warning'));
    });

    group.querySelector('.copy-translated-btn').addEventListener('click', () => {
      navigator.clipboard.writeText(msg.translatedText)
        .then(() => showToast('Translation copied!', 'success'))
        .catch(() => showToast('Copy failed.', 'warning'));
    });

    return group;
  }

  // ============================================================
  // 7. RENDER MESSAGES
  // ============================================================

  function renderMessages() {

    if (!conversationFeed) return;

    conversationFeed.innerHTML = '';

    if (state.messages.length === 0) {

      const emptyCard = document.createElement('div');

      emptyCard.className = 'feed-empty-state';

      emptyCard.innerHTML = `
        <div class="empty-state-icon">💬</div>

        <h3 class="empty-state-title">No Messages Yet</h3>

        <p class="empty-state-desc">
          Start an AI patient intake or type a message below.
        </p>
      `;

      conversationFeed.appendChild(emptyCard);

      if (messageCounter) {
        messageCounter.textContent = '0 Messages';
      }

      return;
    }

    state.messages.forEach(msg => {

      const element = createChatGroupElement(msg);

      conversationFeed.appendChild(element);

    });

    if (messageCounter) {
      messageCounter.textContent =
        `${state.messages.length} Messages`;
    }

    scrollToBottom();
  }

  // ============================================================
  // 8. TRANSLATION API
  // ============================================================

  async function translateMessage(text, sourceLang, targetLang) {

    const response = await fetch('http://127.0.0.1:5000/api/message', {

      method: 'POST',

      headers: {
        'Content-Type': 'application/json'
      },

      body: JSON.stringify({

        message: text,

        source_language: languageNames[sourceLang].name,

        target_language: languageNames[targetLang].name

      })

    });

    if (!response.ok) {
      throw new Error('Translation API failed.');
    }

    const result = await response.json();

    if (result.status !== 'success') {
      throw new Error('Translation unsuccessful.');
    }

    return result.translated_text;
  }

  // ============================================================
  // 9. ADD NORMAL CHAT MESSAGE
  // ============================================================

  function formatIntakeHistoryMessage(message) {
    const speaker = message.speaker === 'ai'
      ? 'AI'
      : message.speaker === 'doctor'
        ? 'Doctor'
        : 'Patient';
    const sourceLanguage =
      languageNames[message.sourceLang]?.name || message.sourceLang;
    const targetLanguage =
      languageNames[message.targetLang]?.name || message.targetLang;

    return `${speaker} (${sourceLanguage}, original): ${message.originalText}\n` +
      `Translation to ${targetLanguage}: ${message.translatedText}`;
  }

  async function addNewMessage(originalText, speakerRole) {

    if (!originalText || !originalText.trim()) return;

    if (state.intakeBusy) {
      showToast('Please wait for the AI question.', 'info');
      return;
    }

    const sourceLang = speakerRole === 'doctor'
      ? state.doctorLang
      : state.patientLang;

    const targetLang = speakerRole === 'doctor'
      ? state.patientLang
      : state.doctorLang;

    try {

      showToast('Translating message...', 'info');

      const translatedText = await translateMessage(
        originalText.trim(),
        sourceLang,
        targetLang
      );

      const messageObj = {

        id: Date.now() + Math.random(),

        speaker: speakerRole,

        sourceLang: sourceLang,

        targetLang: targetLang,

        originalText: originalText.trim(),

        translatedText: translatedText,

        timestamp: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit'
        })

      };

      state.messages.push(messageObj);

      renderMessages();

      showToast('Message translated successfully!', 'success');

      // AI intake handling
      if (state.intakeActive) {
        if (speakerRole === 'doctor') {
          // Doctor manually asked a question
          state.intakeHistory.push(formatIntakeHistoryMessage(messageObj));
          // If AI was active, automatically pause AI so the doctor has full control
          if (!state.aiPaused) {
            pauseAI(false);
          }
          // After doctor speaks, set next speaker to patient
          setActiveSpeaker('patient');
        } else if (speakerRole === 'patient') {
          // Patient answered
          state.intakeHistory.push(formatIntakeHistoryMessage(messageObj));
          if (!state.aiPaused) {
            // AI is active: ask exactly ONE follow-up question
            await askIntakeFollowUp();
            setActiveSpeaker('patient');
          } else {
            // Doctor takeover is active: DO NOT trigger automatic AI questions!
            // Give control back to doctor to review translation and ask next question
            setActiveSpeaker('doctor');
            showToast('Patient answered. Doctor speaking.', 'info');
          }
        }
      } else {
        // Normal consultation mode without AI intake
        setActiveSpeaker(
          speakerRole === 'doctor' ? 'patient' : 'doctor'
        );
      }

    } catch (error) {

      console.error('Message error:', error);

      showToast('Could not process message. Check your backend.', 'warning');

    }
  }

  // ============================================================
  // 10. AI CONTROLS AND TAKEOVER
  // ============================================================

  function updateAIControlsUI() {
    if (!state.intakeActive) {
      if (startIntakeBtn) {
        startIntakeBtn.classList.remove('hidden');
        startIntakeBtn.disabled = false;
        startIntakeBtn.innerHTML = '<span>🤖</span><span>Start AI Intake</span>';
      }
      pauseAIBtn?.classList.add('hidden');
      resumeAIBtn?.classList.add('hidden');
      aiStatusBadge?.classList.add('hidden');
      return;
    }

    if (startIntakeBtn) {
      startIntakeBtn.classList.add('hidden');
    }

    if (state.aiPaused) {
      pauseAIBtn?.classList.add('hidden');
      resumeAIBtn?.classList.remove('hidden');
      if (aiStatusBadge) {
        aiStatusBadge.classList.remove('hidden');
        aiStatusBadge.className = 'ai-status-badge paused';
      }
      if (aiStatusText) {
        aiStatusText.textContent = 'Doctor Takeover (AI Paused)';
      }
    } else {
      pauseAIBtn?.classList.remove('hidden');
      resumeAIBtn?.classList.add('hidden');
      if (aiStatusBadge) {
        aiStatusBadge.classList.remove('hidden');
        aiStatusBadge.className = 'ai-status-badge active';
      }
      if (aiStatusText) {
        aiStatusText.textContent = 'AI Active';
      }
    }
  }

  function pauseAI(notifyUser = true) {
    if (!state.intakeActive || state.aiPaused) return;

    state.aiPaused = true;
    updateAIControlsUI();
    setActiveSpeaker('doctor');

    if (notifyUser) {
      showToast('Doctor takeover active. AI is paused. You can ask questions manually.', 'info');
    }
  }

  async function resumeAI() {
    if (!state.intakeActive || !state.aiPaused) return;

    state.aiPaused = false;
    updateAIControlsUI();
    showToast('AI assistance resumed. AI will continue patient intake.', 'success');

    // If the last message was an unaddressed patient answer and AI is not busy, ask one follow-up
    const lastMsg = state.messages[state.messages.length - 1];
    if (lastMsg && lastMsg.speaker === 'patient' && !state.intakeBusy) {
      await askIntakeFollowUp();
    } else {
      setActiveSpeaker('patient');
    }
  }

  // ============================================================
  // 11. AI QUESTION DISPLAY
  // ============================================================

  async function addAIQuestionToChat(question, sourceLang, targetLang) {

    const translatedText = await translateMessage(
      question,
      sourceLang,
      targetLang
    );

    const messageObj = {

      id: Date.now() + Math.random(),

      speaker: 'ai',

      sourceLang: sourceLang,

      targetLang: targetLang,

      originalText: question,

      translatedText: translatedText,

      timestamp: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit'
      })

    };

    state.messages.push(messageObj);

    renderMessages();
  }

  // ============================================================
  // 12. ASK GEMINI FOLLOW-UP QUESTION (ONE AT A TIME)
  // ============================================================

  async function askIntakeFollowUp() {

    if (state.intakeBusy || state.aiPaused || !state.intakeActive) return;

    state.intakeBusy = true;
    const doctorLang = state.doctorLang;
    const patientLang = state.patientLang;

    try {

      showToast('MediBridge AI is preparing a question...', 'info');

      const response = await fetch('http://127.0.0.1:5000/api/intake', {

        method: 'POST',

        headers: {
          'Content-Type': 'application/json'
        },

        body: JSON.stringify({
          patient_history: state.intakeHistory.join('\n'),
          doctor_language: doctorLang
        })

      });

      if (!response.ok) {
        throw new Error('Intake API failed.');
      }

      const result = await response.json();

      if (result.status !== 'success' || !result.follow_up_question) {
        throw new Error('AI did not return a question.');
      }

      // If doctor took over while request was in-flight, discard auto-question
      if (state.aiPaused || !state.intakeActive) {
        return;
      }

      const question = result.follow_up_question;

      state.intakeHistory.push(`AI: ${question}`);

      await addAIQuestionToChat(question, doctorLang, patientLang);

      showToast('AI follow-up question received!', 'success');

    } catch (error) {

      console.error('Intake error:', error);

      showToast(
        'Could not generate an AI question. Check your backend.',
        'warning'
      );

    } finally {

      state.intakeBusy = false;

    }
  }

  // ============================================================
  // 13. START AI PATIENT INTAKE
  // ============================================================

  async function startAIIntake() {

    if (state.intakeActive) return;

    const doctorLang = state.doctorLang;
    const patientLang = state.patientLang;
    const existingMessages = state.messages;
    state.intakeHistory = existingMessages.map(formatIntakeHistoryMessage);

    state.intakeActive = true;
    state.aiPaused = false;
    updateAIControlsUI();

    setActiveSpeaker('patient');

    if (existingMessages.length > 0) {
      await askIntakeFollowUp();
      if (state.intakeActive) {
        setActiveSpeaker('patient');
      }
      return;
    }

    const welcomeQuestions = {

      en: 'Please describe the symptoms or health problem you are experiencing.',

      te: 'దయచేసి మీకు ఉన్న లక్షణాలు లేదా ఆరోగ్య సమస్యను వివరించండి.',

      hi: 'कृपया अपने लक्षणों या स्वास्थ्य समस्या के बारे में बताएं।',

      kn: 'ದಯವಿಟ್ಟು ನಿಮಗೆ ಇರುವ ಲಕ್ಷಣಗಳು ಅಥವಾ ಆರೋಗ್ಯ ಸಮಸ್ಯೆಯನ್ನು ವಿವರಿಸಿ.'

    };

    const welcomeQuestion =
      welcomeQuestions[doctorLang] || welcomeQuestions.en;

    state.intakeHistory.push(`AI: ${welcomeQuestion}`);

    try {

      await addAIQuestionToChat(welcomeQuestion, doctorLang, patientLang);

      showToast(
        'AI Patient Intake started! Please answer the question.',
        'success'
      );

      setActiveSpeaker('patient');

    } catch (error) {

      console.error('Intake start error:', error);

      state.intakeActive = false;
      state.aiPaused = false;

      state.intakeHistory = [];
      updateAIControlsUI();

      showToast('Could not start AI intake.', 'warning');

    }
  }

  // ============================================================
  // 13. LANGUAGE AND SPEAKER UI
  // ============================================================

  function setActiveSpeaker(speaker) {

    state.currentSpeaker = speaker;

    if (speaker === 'doctor') {

      doctorSpeakerBtn?.classList.add('active');
      patientSpeakerBtn?.classList.remove('active');

      composerSpeakerIcon.textContent = '🩺';

      messageInput.placeholder =
        `Type Doctor's message in ${languageNames[state.doctorLang].name}...`;

      micInstructionTitle.textContent =
        `Tap to Speak as Doctor (${languageNames[state.doctorLang].name})`;

    } else {

      patientSpeakerBtn?.classList.add('active');
      doctorSpeakerBtn?.classList.remove('active');

      composerSpeakerIcon.textContent = '👤';

      messageInput.placeholder =
        `Describe your symptoms in ${languageNames[state.patientLang].name}...`;

      micInstructionTitle.textContent =
        `Tap to Speak as Patient (${languageNames[state.patientLang].name})`;

    }

    updateQuickPhrases();
  }

  function updateQuickPhrases() {

    if (!quickPhrasesContainer) return;

    quickPhrasesContainer.innerHTML = '';

    const phrases = quickPhrasesByRole[state.currentSpeaker] || [];

    const lang = state.currentSpeaker === 'doctor'
      ? state.doctorLang
      : state.patientLang;

    phrases.forEach(item => {

      const phraseText = item[lang] || item.en;

      const button = document.createElement('button');

      button.type = 'button';
      button.className = 'phrase-pill';
      button.textContent = phraseText;

      button.addEventListener('click', () => {

        messageInput.value = phraseText;

        messageInput.focus();

      });

      quickPhrasesContainer.appendChild(button);

    });
  }

  function updateLanguagePairUI() {

    const doc = languageNames[state.doctorLang];
    const pat = languageNames[state.patientLang];

    if (activePairText) {
      activePairText.textContent =
        `${doc.name} (${doc.native}) ⇄ ${pat.name} (${pat.native})`;
    }

    if (doctorSpeakerLangTag) {
      doctorSpeakerLangTag.textContent = `(${doc.name})`;
    }

    if (patientSpeakerLangTag) {
      patientSpeakerLangTag.textContent = `(${pat.name})`;
    }

    setActiveSpeaker(state.currentSpeaker);
  }

  // ============================================================
  // 15. MICROPHONE MODAL (TEMPORARY EXISTING INTERFACE)
  // ============================================================

  function updateMicModalSamples() {

    if (!micSampleList) return;

    micSampleList.innerHTML = '';

    const lang = state.currentSpeaker === 'doctor'
      ? state.doctorLang
      : state.patientLang;

    const phrases = quickPhrasesByRole[state.currentSpeaker] || [];

    if (micActiveSpeakerDesc) {
      micActiveSpeakerDesc.textContent =
        `Current speaker: ${state.currentSpeaker}`;
    }

    phrases.forEach(item => {

      const phrase = item[lang] || item.en;

      const button = document.createElement('button');

      button.type = 'button';
      button.className = 'mic-sample-item';
      button.textContent = phrase;

      button.addEventListener('click', () => {

        addNewMessage(phrase, state.currentSpeaker);

        closeModal(micModal);

      });

      micSampleList.appendChild(button);

    });
  }

  // ============================================================
  // 16. EVENT LISTENERS
  // ============================================================

  doctorLangSelect?.addEventListener('change', event => {

    state.doctorLang = event.target.value;

    if (state.doctorLang === state.patientLang) {

      state.patientLang =
        ['te', 'hi', 'kn', 'en'].find(
          lang => lang !== state.doctorLang
        );

      patientLangSelect.value = state.patientLang;

    }

    updateLanguagePairUI();

  });

  patientLangSelect?.addEventListener('change', event => {

    state.patientLang = event.target.value;

    if (state.patientLang === state.doctorLang) {

      state.doctorLang =
        ['en', 'te', 'hi', 'kn'].find(
          lang => lang !== state.patientLang
        );

      doctorLangSelect.value = state.doctorLang;

    }

    updateLanguagePairUI();

  });

  swapLanguagesBtn?.addEventListener('click', () => {

    const temp = state.doctorLang;

    state.doctorLang = state.patientLang;
    state.patientLang = temp;

    doctorLangSelect.value = state.doctorLang;
    patientLangSelect.value = state.patientLang;

    updateLanguagePairUI();

  });

  doctorSpeakerBtn?.addEventListener('click', () => {

    setActiveSpeaker('doctor');

    // Doctor takeover: if AI intake was running, pause it immediately
    if (state.intakeActive && !state.aiPaused) {
      pauseAI(true);
    }

  });

  patientSpeakerBtn?.addEventListener('click', () => {

    setActiveSpeaker('patient');

  });

  // ============================================================
  // 17. PATIENT NAME & SHARED MICROPHONE
  // ============================================================

  patientNameInput?.addEventListener('input', () => {
    state.patientName = patientNameInput.value.trim();
    if (clearPatientNameBtn) {
      clearPatientNameBtn.classList.toggle('hidden', !patientNameInput.value);
    }
    if (reportPatientNameInput && reportPatientNameInput.value !== patientNameInput.value) {
      reportPatientNameInput.value = patientNameInput.value;
    }
  });

  clearPatientNameBtn?.addEventListener('click', () => {
    if (patientNameInput) {
      patientNameInput.value = '';
      patientNameInput.focus();
    }
    state.patientName = '';
    clearPatientNameBtn.classList.add('hidden');
    if (reportPatientNameInput) {
      reportPatientNameInput.value = '';
    }
    updatePatientBannerInReport('');
  });

  sharedMicBtn?.addEventListener('click', () => {

    messageInput.focus();

    showToast(
      'Click the message box and activate your preferred voice typing tool to speak.'
    );

  });

  // ============================================================
  // 18. MESSAGE FORM
  // ============================================================

  messageForm?.addEventListener('submit', event => {

    event.preventDefault();

    const text = messageInput.value.trim();

    if (!text) return;

    if (state.intakeBusy) {
      showToast('Please wait for the AI question.', 'info');
      return;
    }

    messageInput.value = '';

    addNewMessage(text, state.currentSpeaker);

    messageInput.focus();

  });

  // ============================================================
  // 19. AI CONTROLS: START, PAUSE & RESUME
  // ============================================================

  startIntakeBtn?.addEventListener('click', () => {
    startAIIntake();
  });

  pauseAIBtn?.addEventListener('click', () => {
    pauseAI(true);
  });

  resumeAIBtn?.addEventListener('click', () => {
    resumeAI();
  });

  // ============================================================
  // 20. CLINICAL INTAKE REPORT GENERATOR
  // ============================================================

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function formatInlineMarkdown(str) {
    let escaped = escapeHtml(str);
    escaped = escaped.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    escaped = escaped.replace(/\*(.+?)\*/g, '<em>$1</em>');
    return escaped;
  }

  function formatMarkdownToHTML(text) {
    if (!text) return '';
    const lines = text.split('\n');
    let html = '';
    let inList = false;
    let inSection = false;

    for (let rawLine of lines) {
      let line = rawLine.trim();
      if (!line) {
        if (inList) {
          html += '</ul>';
          inList = false;
        }
        continue;
      }

      // Markdown headings ### or ## or #
      const hashHeadingMatch = line.match(/^#{1,4}\s+(.+)/);
      // Bold standalone line heading like **1. Main Symptoms:** or **Main Symptoms**
      const boldHeadingMatch = line.match(/^\*\*(.+?)\*\*:?$/);

      if (hashHeadingMatch || boldHeadingMatch) {
        if (inList) {
          html += '</ul>';
          inList = false;
        }
        if (inSection) {
          html += '</div>'; // close previous section block
          inSection = false;
        }
        const cleanHeading = hashHeadingMatch
          ? hashHeadingMatch[1]
          : boldHeadingMatch[1].replace(/:$/, '');
        html += '<div class="report-section-block" style="margin-bottom: 12px;">';
        html += `<h4 class="report-section-heading" style="break-after: avoid; page-break-after: avoid;">${escapeHtml(cleanHeading)}</h4>`;
        inSection = true;
        continue;
      }

      // Bullet lists (- or * or •) or numbered lists (1. or 2.)
      const bulletMatch = line.match(/^[-*•]\s+(.+)/) || line.match(/^(\d+\.)\s+(.+)/);
      if (bulletMatch) {
        if (!inList) {
          html += '<ul class="report-bullet-list">';
          inList = true;
        }
        const itemText = bulletMatch[2] || bulletMatch[1];
        html += `<li>${formatInlineMarkdown(itemText)}</li>`;
        continue;
      }

      if (inList) {
        html += '</ul>';
        inList = false;
      }

      // Standard paragraph
      html += `<p class="report-paragraph">${formatInlineMarkdown(line)}</p>`;
    }

    if (inList) html += '</ul>';
    if (inSection) html += '</div>';
    return html;
  }

  function renderClinicalReportDocument(markdownText, patientName) {
    let html = '';
    const name = (patientName || '').trim();
    if (name) {
      html += `
        <div class="report-patient-banner" id="reportPatientBanner">
          <div class="patient-banner-title">
            <span class="patient-banner-icon">👤</span>
            <span class="patient-banner-label">PATIENT RECORD:</span>
            <strong class="patient-banner-name" id="reportBannerPatientName">${escapeHtml(name)}</strong>
          </div>
          <span class="patient-banner-badge">Pending Doctor Verification</span>
        </div>
      `;
    }
    html += formatMarkdownToHTML(markdownText);
    return html;
  }

  function updatePatientBannerInReport(patientName) {
    if (!clinicalReportContent) return;
    const name = (patientName || '').trim();
    const existingBanner = document.getElementById('reportPatientBanner');

    if (name) {
      if (existingBanner) {
        const nameEl = document.getElementById('reportBannerPatientName');
        if (nameEl) nameEl.textContent = name;
      } else {
        const bannerHtml = `
          <div class="report-patient-banner" id="reportPatientBanner">
            <div class="patient-banner-title">
              <span class="patient-banner-icon">👤</span>
              <span class="patient-banner-label">PATIENT RECORD:</span>
              <strong class="patient-banner-name" id="reportBannerPatientName">${escapeHtml(name)}</strong>
            </div>
            <span class="patient-banner-badge">Pending Doctor Verification</span>
          </div>
        `;
        clinicalReportContent.insertAdjacentHTML('afterbegin', bannerHtml);
      }
    } else {
      if (existingBanner) {
        existingBanner.remove();
      }
    }
  }

  function getReportFilename(ext = 'pdf') {
    const rawName = (reportPatientNameInput ? reportPatientNameInput.value : state.patientName).trim();
    if (rawName) {
      const sanitized = rawName
        .replace(/[<>:"/\\|?*\u0000-\u001F]/g, '')
        .trim()
        .replace(/\s+/g, '_')
        .replace(/[. ]+$/g, '');
      if (sanitized) {
        return `${sanitized}_Clinical_Report.${ext}`;
      }
    }
    return `Clinical_Report.${ext}`;
  }

  async function generateClinicalReport() {
    if (state.messages.length === 0) {
      showToast('No consultation messages to generate a report from. Please conduct a consultation first.', 'warning');
      return;
    }

    openModal(clinicalReportModal);
    reportLoadingIndicator?.classList.remove('hidden');
    reportErrorMessage?.classList.add('hidden');
    clinicalReportContainer?.classList.add('hidden');
    reportVerification.reset(reportVerificationCheckbox);

    if (reportPatientNameInput) {
      reportPatientNameInput.value = state.patientName || '';
    }

    const transcript = state.messages.map(m => {
      const role = m.speaker === 'doctor'
        ? 'Doctor'
        : (m.speaker === 'patient' ? 'Patient' : 'AI Intake Assistant');
      const srcName = languageNames[m.sourceLang]?.name || m.sourceLang;
      const tgtName = languageNames[m.targetLang]?.name || m.targetLang;
      return `[${role}] (${srcName}): ${m.originalText}\n[Translated to ${tgtName}]: ${m.translatedText}`;
    }).join('\n\n');

    try {
      const response = await fetch('http://127.0.0.1:5000/api/generate-report', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          patient_history: transcript,
          patient_name: state.patientName || ''
        })
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.message || 'Server error while generating clinical report.');
      }

      const result = await response.json();
      if (result.status !== 'success' || !result.clinical_report) {
        throw new Error('No clinical report received from AI.');
      }

      state.rawAiReportText = result.clinical_report;

      if (reportGeneratedDate) {
        reportGeneratedDate.textContent = new Date().toLocaleString([], {
          dateStyle: 'medium',
          timeStyle: 'short'
        });
      }

      if (reportLanguagePair) {
        reportLanguagePair.textContent = `${languageNames[state.doctorLang].name} (Doctor) ↔ ${languageNames[state.patientLang].name} (Patient)`;
      }

      if (reportMessageCount) {
        reportMessageCount.textContent = `${state.messages.length} messages analyzed`;
      }

      if (clinicalReportContent) {
        clinicalReportContent.innerHTML = renderClinicalReportDocument(result.clinical_report, state.patientName);
      }

      reportLoadingIndicator?.classList.add('hidden');
      clinicalReportContainer?.classList.remove('hidden');
      showToast('Clinical report generated! You can edit details before saving.', 'success');

    } catch (error) {
      console.error('Report generation error:', error);
      reportLoadingIndicator?.classList.add('hidden');
      reportErrorMessage?.classList.remove('hidden');
      if (reportErrorText) {
        reportErrorText.textContent = error.message || 'Could not connect to the backend server. Please verify Flask is running.';
      }
      showToast('Failed to generate clinical report.', 'warning');
    }
  }

  // Doctor editing patient name in report modal
  reportVerification.resetOnEdit(clinicalReportContent, reportVerificationCheckbox);
  reportVerification.resetOnEdit(reportPatientNameInput, reportVerificationCheckbox);

  reportPatientNameInput?.addEventListener('input', () => {
    state.patientName = reportPatientNameInput.value.trim();
    if (patientNameInput && patientNameInput.value !== reportPatientNameInput.value) {
      patientNameInput.value = reportPatientNameInput.value;
      if (clearPatientNameBtn) {
        clearPatientNameBtn.classList.toggle('hidden', !patientNameInput.value);
      }
    }
    updatePatientBannerInReport(state.patientName);
  });

  // Reset report edits to original AI intake
  resetReportEditsBtn?.addEventListener('click', () => {
    if (!state.rawAiReportText) {
      showToast('No original report text available to reset.', 'info');
      return;
    }
    if (clinicalReportContent) {
      clinicalReportContent.innerHTML = renderClinicalReportDocument(state.rawAiReportText, state.patientName);
    }
    reportVerification.reset(reportVerificationCheckbox);
    showToast('Reset report to original AI generation.', 'info');
  });

  // Download the doctor-editable clinical intake report as a readable, paginated PDF.
  async function downloadClinicalReportPDF() {
    if (!reportVerification.isVerified(reportVerificationCheckbox)) {
      showToast('Review and verify the clinical report before downloading the PDF.', 'warning');
      return;
    }

    const filename = getReportFilename('pdf');
    const verificationStatus = reportVerification.getPdfStatus(reportVerificationCheckbox);
    const patientNameVal = (reportPatientNameInput?.value || state.patientName || '').trim();
    const reportBodyHtml = clinicalReportContent?.innerHTML || '';
    const reportTextContent = clinicalReportContent?.cloneNode(true);
    reportTextContent?.querySelector('#reportPatientBanner')?.remove();
    if (!reportTextContent?.textContent.trim()) {
      showToast('Generate a clinical report before downloading it.', 'warning');
      return;
    }

    showToast(`Generating ${filename}...`, 'info');

    const printContainer = document.createElement('div');
    printContainer.id = 'pdfExportRenderContainer';
    printContainer.style.position = 'absolute';
    printContainer.style.top = '0';
    printContainer.style.left = '0';
    printContainer.style.width = '794px';
    printContainer.style.minHeight = '1123px';
    printContainer.style.opacity = '1';
    printContainer.style.visibility = 'visible';
    printContainer.style.overflow = 'visible';
    printContainer.style.backgroundColor = '#ffffff';
    printContainer.style.zIndex = '2147483647';
    printContainer.style.pointerEvents = 'none';
    printContainer.style.margin = '0';
    printContainer.style.padding = '0';
    printContainer.style.boxSizing = 'border-box';
    printContainer.style.fontFamily = "'Plus Jakarta Sans', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
    printContainer.style.color = '#0f172a';

    printContainer.innerHTML = `
      <div style="box-sizing: border-box; padding: 0; margin: 0; font-family: inherit; color: #0f172a;">
        <header style="border-bottom: 2px solid #0d9488; padding-bottom: 8px; margin-bottom: 12px;">
          <h1 style="font-size: 18px; font-weight: 800; color: #0d9488; margin: 0;">MediBridge AI — Clinical Intake Report</h1>
          ${patientNameVal ? `<p style="font-size: 12px; margin: 5px 0 0;"><strong>Patient:</strong> ${escapeHtml(patientNameVal)}</p>` : ''}
          <p style="font-size: 10px; color: #64748b; margin: 4px 0 0;">${escapeHtml(reportGeneratedDate?.textContent || new Date().toLocaleString())} · ${escapeHtml(reportLanguagePair?.textContent || '')}</p>
          <p style="font-size: 10px; font-weight: 700; color: #0f766e; margin: 4px 0 0;">${escapeHtml(verificationStatus)}</p>
        </header>
        <main class="pdf-report-body" style="font-size: 11.5px; line-height: 1.55;">
          ${reportBodyHtml}
        </main>
        <p style="font-size: 10px; line-height: 1.45; color: #92400e; border-top: 1px solid #fef3c7; padding-top: 8px; margin-top: 16px;">
          AI-generated intake summary based on unverified patient statements. Review and verify all information before clinical intervention.
        </p>
      </div>
    `;
    printContainer.querySelector('#reportPatientBanner')?.remove();

    document.body.appendChild(printContainer);

    try {
      if (!window.html2pdf) {
        throw new Error('The PDF export library is not available.');
      }
      await document.fonts.ready;
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      if (!printContainer.isConnected || !printContainer.textContent.trim()) {
        throw new Error('The PDF render content was not prepared.');
      }
      const options = {
        margin: [10, 12, 14, 12],
        filename,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: {
          scale: 2,
          useCORS: true,
          logging: false,
          backgroundColor: '#ffffff',
          scrollY: 0,
          scrollX: 0,
          windowWidth: 794,
          width: 794,
          height: printContainer.scrollHeight
        },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
        pagebreak: { mode: ['css', 'legacy'] }
      };

      await html2pdf().set(options).from(printContainer).save();
      showToast(`Downloaded ${filename} successfully!`, 'success');
    } catch (err) {
      console.error('PDF generation error:', err);
      showToast('Could not generate the clinical report PDF.', 'warning');
    } finally {
      printContainer.remove();
    }
  }

  downloadPdfBtn?.addEventListener('click', () => {
    downloadClinicalReportPDF();
  });

  generateReportBtn?.addEventListener('click', () => {
    generateClinicalReport();
  });

  retryReportBtn?.addEventListener('click', () => {
    generateClinicalReport();
  });

  closeReportModalBtn?.addEventListener('click', () => {
    closeModal(clinicalReportModal);
  });

  closeReportBottomBtn?.addEventListener('click', () => {
    closeModal(clinicalReportModal);
  });

  printReportBtn?.addEventListener('click', () => {
    const filename = getReportFilename('pdf');
    const prevTitle = document.title;
    document.title = filename.replace(/\.pdf$/i, '');
    document.body.classList.add('printing-clinical-report');
    window.print();
    setTimeout(() => {
      document.body.classList.remove('printing-clinical-report');
      document.title = prevTitle;
    }, 1000);
  });

  // ============================================================
  // 21. CLEAR CONVERSATION
  // ============================================================

  clearConversationBtn?.addEventListener('click', () => {

    openModal(clearModal);

  });

  cancelClearBtn?.addEventListener('click', () => {

    closeModal(clearModal);

  });

  confirmClearBtn?.addEventListener('click', () => {

    state.messages = [];

    state.intakeHistory = [];

    state.intakeActive = false;

    state.aiPaused = false;

    state.intakeBusy = false;

    state.patientName = '';

    state.rawAiReportText = '';

    if (patientNameInput) {
      patientNameInput.value = '';
    }

    if (clearPatientNameBtn) {
      clearPatientNameBtn.classList.add('hidden');
    }

    if (reportPatientNameInput) {
      reportPatientNameInput.value = '';
    }

    updateAIControlsUI();

    renderMessages();

    closeModal(clearModal);

    showToast('Conversation cleared.', 'success');

  });

  // ============================================================
  // 23. GUIDE MODAL
  // ============================================================

  guideBtn?.addEventListener('click', () => {
    openModal(guideModal);
  });

  closeGuideModalBtn?.addEventListener('click', () => {
    closeModal(guideModal);
  });

  closeGuideBottomBtn?.addEventListener('click', () => {
    closeModal(guideModal);
  });

  [clearModal, micModal, guideModal, clinicalReportModal].forEach(modal => {

    modal?.addEventListener('click', event => {

      if (event.target === modal) {
        closeModal(modal);
      }

    });

  });

  document.addEventListener('keydown', event => {

    if (event.key === 'Escape') {

      [clearModal, micModal, guideModal, clinicalReportModal].forEach(closeModal);

    }

  });

  // ============================================================
  // 24. INITIALIZATION
  // ============================================================

  updateLanguagePairUI();

  updateAIControlsUI();

  renderMessages();

});
