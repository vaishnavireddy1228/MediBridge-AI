from flask import Flask, jsonify, request
from flask_cors import CORS
from translation import (
    translate_text,
    generate_follow_up_question,
    generate_intake_report
)

app = Flask(__name__)
CORS(app)

@app.route("/")
def home():
    return "Welcome to MediBridge AI!"

# Health check API
@app.route("/api/health")
def health():
    return jsonify({
        "status": "success",
        "message": "MediBridge AI Backend is running"
    })

@app.route("/api/message", methods=["POST"])
def receive_message():
    try:
        data = request.get_json() or {}

        message = data.get("message", "")
        source_language = data.get("source_language", "en")
        target_language = data.get("target_language", "en")

        if not message.strip():
            return jsonify({
                "status": "error",
                "message": "Message is empty"
            }), 400

        translated_text = translate_text(
            message,
            source_language,
            target_language
        )

        return jsonify({
            "status": "success",
            "received_message": message,
            "translated_text": translated_text,
            "source_language": source_language,
            "target_language": target_language
        })
    except Exception as e:
        print("Message translation error:", e)
        return jsonify({
            "status": "error",
            "message": str(e)
        }), 500

@app.route("/api/intake", methods=["POST"])
def patient_intake():
    try:
        data = request.get_json() or {}

        patient_history = data.get("patient_history", "")
        doctor_language = (
            data.get("doctor_language")
            or data.get("patient_language")
            or "English"
        )

        print("Doctor language received for intake:", doctor_language)

        question = generate_follow_up_question(
            patient_history,
            doctor_language
        )

        return jsonify({
            "status": "success",
            "follow_up_question": question
        })
    except Exception as e:
        print("Patient intake error:", e)
        return jsonify({
            "status": "error",
            "message": str(e)
        }), 500

@app.route("/api/generate-report", methods=["POST"])
def generate_report():
    try:
        data = request.get_json() or {}

        patient_history = data.get("patient_history", "")
        patient_name = data.get("patient_name", "").strip()

        if not patient_history.strip():
            return jsonify({
                "status": "error",
                "message": "Patient conversation is empty"
            }), 400

        print(f"Generating clinical report (Patient: '{patient_name if patient_name else 'None'}')...")
        report = generate_intake_report(patient_history, patient_name=patient_name)

        return jsonify({
            "status": "success",
            "clinical_report": report,
            "patient_name": patient_name
        })
    except Exception as e:
        print("Generate report error:", e)
        return jsonify({
            "status": "error",
            "message": str(e)
        }), 500

    
if __name__ == "__main__":
    app.run(debug=True)
