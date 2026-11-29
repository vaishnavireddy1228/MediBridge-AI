import requests

url = "http://127.0.0.1:5000/api/message"

data = {
    "message": "నాకు జ్వరం ఉంది",
    "source_language": "Telugu",
    "target_language": "English"
}

response = requests.post(url, json=data)

print("Status Code:", response.status_code)
print("Response:", response.json())
