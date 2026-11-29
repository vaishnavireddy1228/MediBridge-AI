import json
import app

client = app.app.test_client()

# 18-message consultation transcript
messages = [
    {
        "id": 1,
        "speaker": "ai",
        "sourceLang": "en",
        "targetLang": "te",
        "originalText": "Please describe the symptoms or health problem you are experiencing.",
        "translatedText": "దయచేసి మీకు ఉన్న లక్షణాలు లేదా ఆరోగ్య సమస్యను వివరించండి.",
        "timestamp": "10:15 AM"
    },
    {
        "id": 2,
        "speaker": "patient",
        "sourceLang": "te",
        "targetLang": "en",
        "originalText": "నాకు గత 4 రోజులుగా తీవ్రమైన జ్వరం మరియు పొడి దగ్గు ఉంది.",
        "translatedText": "I have had a high fever and a persistent dry cough for the past 4 days.",
        "timestamp": "10:16 AM"
    },
    {
        "id": 3,
        "speaker": "ai",
        "sourceLang": "en",
        "targetLang": "te",
        "originalText": "Have you been experiencing any shortness of breath or difficulty breathing?",
        "translatedText": "మీకు శ్వాస తీసుకోవడంలో ఇబ్బంది లేదా ఆయాసం ఉందా?",
        "timestamp": "10:17 AM"
    },
    {
        "id": 4,
        "speaker": "patient",
        "sourceLang": "te",
        "targetLang": "en",
        "originalText": "అవును, ముఖ్యంగా మెట్లు ఎక్కేటప్పుడు లేదా ఇంట్లో నడిచేటప్పుడు.",
        "translatedText": "Yes, especially when climbing stairs or walking around the house.",
        "timestamp": "10:18 AM"
    },
    {
        "id": 5,
        "speaker": "ai",
        "sourceLang": "en",
        "targetLang": "te",
        "originalText": "Are you experiencing any chest pain or tightness when you cough?",
        "translatedText": "దగ్గినప్పుడు మీకు ఛాతీలో నొప్పి లేదా బిగుతుగా అనిపిస్తుందా?",
        "timestamp": "10:19 AM"
    },
    {
        "id": 6,
        "speaker": "patient",
        "sourceLang": "te",
        "targetLang": "en",
        "originalText": "నా ఛాతీ మధ్యలో కొద్దిగా బిగుతుగా ఉంది, కానీ తీవ్రమైన నొప్పి లేదు.",
        "translatedText": "A mild tightness in the center of my chest, but no sharp pain.",
        "timestamp": "10:20 AM"
    },
    # Doctor Takeover begins
    {
        "id": 7,
        "speaker": "doctor",
        "sourceLang": "en",
        "targetLang": "te",
        "originalText": "Do you have any chills, shivering, or night sweats along with the fever?",
        "translatedText": "జ్వరంతో పాటు మీకు చలి, వణుకు లేదా రాత్రిపూట చెమటలు పడుతున్నాయా?",
        "timestamp": "10:21 AM"
    },
    {
        "id": 8,
        "speaker": "patient",
        "sourceLang": "te",
        "targetLang": "en",
        "originalText": "అవును డాక్టర్, రాత్రి 2 గంటల సమయంలో నాకు విపరీతమైన వణుకు వస్తుంది.",
        "translatedText": "Yes doctor, I have intense shivering episodes at night, usually around 2 AM.",
        "timestamp": "10:22 AM"
    },
    {
        "id": 9,
        "speaker": "doctor",
        "sourceLang": "en",
        "targetLang": "te",
        "originalText": "Have you measured your body temperature with a thermometer?",
        "translatedText": "మీరు థర్మామీటర్‌తో మీ శరీర ఉష్ణోగ్రతను కొలిచారా?",
        "timestamp": "10:23 AM"
    },
    {
        "id": 10,
        "speaker": "patient",
        "sourceLang": "te",
        "targetLang": "en",
        "originalText": "అవును, నిన్న సాయంత్రం 102.4 డిగ్రీల ఫారెన్‌హీట్ ఉంది.",
        "translatedText": "Yes, it reached 102.4 degrees Fahrenheit yesterday evening.",
        "timestamp": "10:24 AM"
    },
    {
        "id": 11,
        "speaker": "doctor",
        "sourceLang": "en",
        "targetLang": "te",
        "originalText": "Are you currently taking any paracetamol or other fever medications?",
        "translatedText": "మీరు ప్రస్తుతం పారాసిటమాల్ లేదా ఇతర జ్వరం మందులు వాడుతున్నారా?",
        "timestamp": "10:25 AM"
    },
    {
        "id": 12,
        "speaker": "patient",
        "sourceLang": "te",
        "targetLang": "en",
        "originalText": "నేను నిన్న ఒక డోలో 650 టాబ్లెట్ తీసుకున్నాను, కానీ 6 గంటల తర్వాత మళ్ళీ జ్వరం వచ్చింది.",
        "translatedText": "I took one Dolo 650 tablet yesterday, but the fever came back after 6 hours.",
        "timestamp": "10:26 AM"
    },
    {
        "id": 13,
        "speaker": "doctor",
        "sourceLang": "en",
        "targetLang": "te",
        "originalText": "Do you have any pre-existing medical conditions like diabetes, asthma, or high blood pressure?",
        "translatedText": "మీకు డయాబెటిస్, ఆస్తమా లేదా అధిక రక్తపోటు వంటి ముందస్తు అనారోగ్య సమస్యలు ఏమైనా ఉన్నాయా?",
        "timestamp": "10:27 AM"
    },
    {
        "id": 14,
        "speaker": "patient",
        "sourceLang": "te",
        "targetLang": "en",
        "originalText": "దీర్ఘకాలిక వ్యాధులు లేవు, కానీ రెండేళ్ల క్రితం తేలికపాటి బ్రోంకైటిస్ వచ్చింది.",
        "translatedText": "No chronic illnesses, but I had mild bronchitis two years ago.",
        "timestamp": "10:28 AM"
    },
    # AI Resumes
    {
        "id": 15,
        "speaker": "ai",
        "sourceLang": "en",
        "targetLang": "te",
        "originalText": "Are you experiencing any other symptoms such as nausea, vomiting, or loss of appetite?",
        "translatedText": "మీకు వికారం, వాంతులు లేదా ఆకలి తగ్గడం వంటి ఇతర లక్షణాలు ఉన్నాయా?",
        "timestamp": "10:29 AM"
    },
    {
        "id": 16,
        "speaker": "patient",
        "sourceLang": "te",
        "targetLang": "en",
        "originalText": "ఆకలి చాలా తగ్గింది మరియు కొంచెం అలసటగా ఉంది, కానీ వికారం లేదా వాంతులు లేవు.",
        "translatedText": "Severe loss of appetite and mild fatigue, but no nausea or vomiting.",
        "timestamp": "10:30 AM"
    },
    {
        "id": 17,
        "speaker": "ai",
        "sourceLang": "en",
        "targetLang": "te",
        "originalText": "Is there any phlegm or sputum when you cough, or is it completely dry?",
        "translatedText": "దగ్గినప్పుడు కఫం వస్తుందా, లేదా పూర్తిగా పొడి దగ్గా?",
        "timestamp": "10:31 AM"
    },
    {
        "id": 18,
        "speaker": "patient",
        "sourceLang": "te",
        "targetLang": "en",
        "originalText": "ఇది పూర్తిగా పొడి దగ్గు, కఫం ఏమీ లేదు.",
        "translatedText": "It is completely dry, no phlegm at all.",
        "timestamp": "10:32 AM"
    }
]

print(f"Total consultation messages: {len(messages)}")

transcript_text = "\n\n".join([
    f"[{m['speaker'].upper()}] ({m['sourceLang']}): {m['originalText']}\n[Translation ({m['targetLang']})]: {m['translatedText']}"
    for m in messages
])

# Call generate report API
response = client.post("/api/generate-report", json={
    "patient_history": transcript_text,
    "patient_name": "Ramesh Kumar"
})

print("API Status:", response.status_code)
res_data = response.get_json()
clinical_report = res_data.get("clinical_report")
print("\nGenerated Clinical Report:\n", clinical_report)

# Save the test data to test_report_data.json for HTML generation
with open("test_report_data.json", "w", encoding="utf-8") as f:
    json.dump({
        "patient_name": "Ramesh Kumar",
        "clinical_report": clinical_report,
        "messages": messages
    }, f, indent=2, ensure_ascii=False)

print("\nSaved test_report_data.json successfully!")
