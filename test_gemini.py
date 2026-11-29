from dotenv import load_dotenv
from google import genai
import os

load_dotenv()

client = genai.Client(
    api_key=os.getenv("GEMINI_API_KEY"),
    http_options={"timeout": 60000}
)

print("Testing Gemini...")

response = client.models.generate_content(
    model="gemini-3.5-flash-lite",
    contents="Translate this Telugu sentence into English: నాకు జ్వరం ఉంది. Reply with only the translation.")

print("Response:", response.text)