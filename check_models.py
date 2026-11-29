from dotenv import load_dotenv
from google import genai
import os

load_dotenv()

client = genai.Client(
    api_key=os.getenv("GEMINI_API_KEY")
)

print("Models supporting text generation:\n")

for model in client.models.list():
    if "generateContent" in model.supported_actions:
        print(model.name)