import unittest
from types import SimpleNamespace
from unittest.mock import patch

import app as app_module
import translation
from translation import generate_follow_up_question


class IntakeLanguageTests(unittest.TestCase):
    def test_intake_api_prefers_doctor_language(self):
        with patch.object(
            app_module,
            "generate_follow_up_question",
            return_value="What else would you like to share?",
        ) as generate_question:
            response = app_module.app.test_client().post(
                "/api/intake",
                json={
                    "patient_history": "Patient: I have a fever.",
                    "patient_language": "te",
                    "doctor_language": "en",
                },
            )

        self.assertEqual(response.status_code, 200)
        generate_question.assert_called_once_with(
            "Patient: I have a fever.",
            "en",
        )

    def test_intake_api_accepts_patient_language_as_fallback(self):
        with patch.object(
            app_module,
            "generate_follow_up_question",
            return_value="ప్రశ్న?",
        ) as generate_question:
            response = app_module.app.test_client().post(
                "/api/intake",
                json={
                    "patient_history": "Patient: I have a fever.",
                    "patient_language": "te",
                },
            )

        self.assertEqual(response.status_code, 200)
        generate_question.assert_called_once_with(
            "Patient: I have a fever.",
            "te",
        )

    def test_intake_api_forwards_empty_history(self):
        with patch.object(
            app_module,
            "generate_follow_up_question",
            return_value="Please describe your symptoms.",
        ) as generate_question:
            response = app_module.app.test_client().post(
                "/api/intake",
                json={
                    "patient_history": "",
                    "doctor_language": "en",
                },
            )

        self.assertEqual(response.status_code, 200)
        generate_question.assert_called_once_with("", "en")

    def test_intake_api_forwards_existing_conversation_history(self):
        history = (
            "Doctor (English, original): Hi.\n"
            "Translation to Telugu: నమస్కారం.\n"
            "Patient (Telugu, original): నాకు తలనొప్పిగా ఉంది.\n"
            "Translation to English: I have a headache."
        )
        with patch.object(
            app_module,
            "generate_follow_up_question",
            return_value="How long have you had the headache?",
        ) as generate_question:
            response = app_module.app.test_client().post(
                "/api/intake",
                json={
                    "patient_history": history,
                    "doctor_language": "en",
                },
            )

        self.assertEqual(response.status_code, 200)
        generate_question.assert_called_once_with(history, "en")

    def test_translation_api_preserves_original_and_uses_selected_direction(self):
        language_pairs = (
            ("English", "Telugu", "How long have you had this headache?"),
            ("Telugu", "English", "నాకు నిన్నటి నుంచి తలనొప్పిగా ఉంది."),
            ("English", "Kannada", "Where does it hurt?"),
            ("Hindi", "Telugu", "आपको कब से सिरदर्द है?"),
        )

        for source_language, target_language, original in language_pairs:
            with self.subTest(
                source=source_language,
                target=target_language,
            ):
                with patch.object(
                    app_module,
                    "translate_text",
                    return_value="translated text",
                ) as translate:
                    response = app_module.app.test_client().post(
                        "/api/message",
                        json={
                            "message": original,
                            "source_language": source_language,
                            "target_language": target_language,
                        },
                    )

                self.assertEqual(response.status_code, 200)
                self.assertEqual(
                    response.json["received_message"],
                    original,
                )
                self.assertEqual(
                    response.json["translated_text"],
                    "translated text",
                )
                translate.assert_called_once_with(
                    original,
                    source_language,
                    target_language,
                )

    def test_ai_question_stays_in_doctor_language_then_translates_to_patient(self):
        doctor_question = "How long have you had this headache?"
        patient_translation = "మీకు ఈ తలనొప్పి ఎంతకాలంగా ఉంది?"
        client = app_module.app.test_client()

        with patch.object(
            app_module,
            "generate_follow_up_question",
            return_value=doctor_question,
        ) as generate_question:
            intake_response = client.post(
                "/api/intake",
                json={
                    "patient_history": "Patient: I have a headache.",
                    "doctor_language": "en",
                    "patient_language": "te",
                },
            )

        self.assertEqual(intake_response.status_code, 200)
        self.assertEqual(
            intake_response.json["follow_up_question"],
            doctor_question,
        )
        generate_question.assert_called_once_with(
            "Patient: I have a headache.",
            "en",
        )

        with patch.object(
            app_module,
            "translate_text",
            return_value=patient_translation,
        ) as translate:
            translation_response = client.post(
                "/api/message",
                json={
                    "message": intake_response.json["follow_up_question"],
                    "source_language": "English",
                    "target_language": "Telugu",
                },
            )

        self.assertEqual(translation_response.status_code, 200)
        self.assertEqual(
            translation_response.json["received_message"],
            doctor_question,
        )
        self.assertEqual(
            translation_response.json["translated_text"],
            patient_translation,
        )
        translate.assert_called_once_with(
            doctor_question,
            "English",
            "Telugu",
        )

    def test_prompt_requires_doctor_language_and_script(self):
        languages = (
            ("en", "English", "Latin"),
            ("te", "Telugu", "Telugu"),
            ("hi", "Hindi", "Devanagari"),
            ("kn", "Kannada", "Kannada"),
        )

        for code, language, script in languages:
            with self.subTest(language=language):
                with patch(
                    "translation._generate_content",
                    return_value=SimpleNamespace(text="  question?  "),
                ) as generate_content:
                    result = generate_follow_up_question(
                        "Patient: I have a fever.",
                        code,
                    )

                prompt = generate_content.call_args.kwargs["contents"]
                self.assertIn(f"entire question naturally in {language}", prompt)
                self.assertIn(f"the {script} script", prompt)
                self.assertIn(
                    f"doctor's selected language is {language}",
                    prompt,
                )
                self.assertIn("Do not mix languages or scripts", prompt)
                self.assertEqual(result, "question?")

    def test_prompt_distinguishes_empty_and_existing_history(self):
        histories = (
            "",
            "Doctor (English, original): Hi.\n"
            "Patient (Telugu, original): నాకు తలనొప్పిగా ఉంది.",
        )

        for history in histories:
            with self.subTest(history_is_empty=not history):
                with patch(
                    "translation._generate_content",
                    return_value=SimpleNamespace(text="What would you like to share?"),
                ) as generate_content:
                    generate_follow_up_question(history, "en")

                prompt = generate_content.call_args.kwargs["contents"]
                self.assertIn(history, prompt)
                self.assertIn(
                    "do not restart with the default opening question",
                    prompt,
                )
                self.assertIn(
                    "Do not repeat questions already asked",
                    prompt,
                )

    def test_ai_endpoints_return_clear_error_when_gemini_key_is_missing(self):
        requests = (
            (
                "/api/message",
                {"message": "Hello", "source_language": "en", "target_language": "te"},
            ),
            (
                "/api/intake",
                {"patient_history": "Patient: I have a headache.", "doctor_language": "en"},
            ),
            (
                "/api/generate-report",
                {"patient_history": "Patient: I have a headache."},
            ),
        )
        expected_message = (
            "This AI feature requires a Gemini API key. Add GEMINI_API_KEY "
            "to your .env file and restart MediBridge AI."
        )

        with patch.object(translation, "client", None):
            client = app_module.app.test_client()
            for endpoint, payload in requests:
                with self.subTest(endpoint=endpoint):
                    response = client.post(endpoint, json=payload)

                    self.assertEqual(response.status_code, 500)
                    self.assertEqual(response.json["status"], "error")
                    self.assertEqual(response.json["message"], expected_message)


if __name__ == "__main__":
    unittest.main()
