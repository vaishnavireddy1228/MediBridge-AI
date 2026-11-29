
import requests

url = "http://127.0.0.1:5000/api/intake"

data = {
    "patient_history": "I have had a fever for three days.",
    "patient_language": "Telugu"
}

response = requests.post(url, json=data)

print("Status Code:", response.status_code)
print("Response:", response.json())
