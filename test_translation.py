
from translation import translate_text

text = "నాకు జ్వరం మరియు తలనొప్పి ఉంది"

result = translate_text(
    text,
    "Telugu",
    "English"
)

print("Original:", text)
print("Translation:", result)
