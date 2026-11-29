
from translation import generate_follow_up_question

patient_history = """
Patient: I have had a fever for three days.
"""

patient_language = "Telugu"

question = generate_follow_up_question(
    patient_history,
    patient_language
)

print("\nAI Follow-up Question:")
print(question)
