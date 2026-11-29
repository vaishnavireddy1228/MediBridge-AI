# MediBridge AI 🩺🌐

> **Breaking Language Barriers in Healthcare**  
> A modern, responsive healthcare communication web application designed for doctors and patients seated together to communicate seamlessly across languages.

---

## 🌟 Overview

**MediBridge AI** bridges the communication divide in clinical settings where healthcare practitioners and patients do not share a common language. Designed specifically for **shared-device consultations** (such as a shared tablet, laptop, or clinic terminal), both the doctor and patient interact with the same intuitive, accessible interface.

### Supported Languages:
- **English** (`en-IN` / `en-US`)
- **Telugu (తెలుగు)** (`te-IN`)
- **Hindi (हिन्दी)** (`hi-IN`)
- **Kannada (ಕನ್ನಡ)** (`kn-IN`)

---

## 🚀 Key Features

1. **Shared Clinic Interface**:
   - Designed for in-person consultations where doctor and patient sit side-by-side or across a desk sharing a single device.
   - **Active Speaker Toggle**: Seamlessly switch between `🩺 Doctor Speaking` and `👤 Patient Speaking`.

2. **Compact WhatsApp-Style Bilingual Chat**:
   - Compact dual-bubble chat group layout distinguishing doctor and patient roles.
   - Displays the original sentence in one bubble and its translated sentence directly below it.
   - Separate audio playback buttons for both the original and translated statements.
   - Clear speaker badges, source/target language indicators, and `AI Translation` badges (never claiming medical verification).

3. **Shared Central Microphone**:
   - Prominent, tactile shared microphone with ripple animation and clear instruction: *"Tap to speak &bull; Shared by Doctor & Patient"*.
   - Honest and professional frontend architecture modal showing speech audio waveforms and quick spoken clinical phrases.

4. **Speech Synthesis (Voice Playback)**:
   - In-card `🔊 Play Audio` button allowing either party to replay translations aloud using the browser's native Web Speech API.
   - Dynamic sound wave visualizer bars during playback.

5. **Quick Clinical Scenarios & Presets**:
   - **General Assessment**: Routine consultation, vitals, and initial checkup.
   - **Fever & Headache**: Thermometer readings, chills, and viral infection evaluation.
   - **Chest & Blood Pressure**: Pain localization, ECG preparation, and cardiac triage.
   - **Prescription & Dosage**: Antibiotic courses, food timing, and compliance instructions.

6. **Print / Save Conversation**:
   - One-click `Print / Save Conversation` button that triggers `window.print()` to print directly or export a pristine bilingual PDF record.
   - Dedicated print-specific CSS hides microphone controls, text inputs, header navigation, and interactive buttons, while including the date/time, language channel, and all conversation messages with both Original and Translated statements.

7. **Additional Controls**:
   - **Swap Languages Button**: 1-click rotation to invert doctor and patient languages.
   - **Copy Translation**: Instant clipboard copying with feedback toasts.
   - **Clear Transcript**: Confirmation modal to safely reset the session.

---

## 🎨 Design System

- **Color Palette**:
  - Medical Teal (`#0D9488`, `#14B8A6`, `#F0FDFA`)
  - Clinical Sky Blue (`#0284C7`, `#0EA5E9`, `#E0F2FE`)
  - Clean White Background (`#FFFFFF`, `#F8FAFC`) with subtle mesh gradients.
- **Typography**: Google Fonts *Plus Jakarta Sans* combined with *Noto Sans Telugu*, *Noto Sans Devanagari*, and *Noto Sans Kannada*.
- **Responsive Layout**: Tailored for desktop monitors, clinic iPads/tablets, and mobile smartphones.

---

## 📁 Project Structure

```
MediBridge-AI/
├── frontend/
│   ├── index.html       # Semantic HTML5 clinical markup & accessible modals
│   ├── style.css        # Clean healthcare UI styles, responsive CSS & animations
│   └── script.js        # Vanilla JS logic, clinical corpus, and speech synthesis
└── README.md            # Project documentation & clinical overview
```

---

## 💻 How to Run

Because MediBridge AI is built with clean vanilla HTML, CSS, and JavaScript, no complex build steps or dependencies are required.

### Option 1: Direct Browser Launch
Simply double-click or open `frontend/index.html` in any modern web browser (Google Chrome, Microsoft Edge, Mozilla Firefox, or Safari).

### Option 2: Local Static Server
You can also serve the files using any lightweight static server:
```bash
# Using Node.js npx serve
npx serve frontend

# Or using Python (if installed)
python -m http.server 8000 --directory frontend
```
Then navigate to `http://localhost:3000` (or `http://localhost:8000`).

---

## 🛡️ Hackathon Transparency & Architecture Note

- MediBridge AI does not connect to external third-party paid APIs or simulate fake backend requests.
- All translation demonstrations utilize an authenticated offline clinical phrasebook and structured medical term matching across English, Telugu, Hindi, and Kannada.
- Voice playback leverages the browser's built-in `window.speechSynthesis` API for local voice synthesis without sending data outside the user's browser.
