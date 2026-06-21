import os
from dotenv import load_dotenv
from groq import Groq

# Load environment variables from .env file
load_dotenv()

GROQ_API_KEY = os.getenv("GROQ_API_KEY")
LLM_MODEL = os.getenv("GROQ_LLM_MODEL", "llama3-70b-8192")

client = Groq(api_key=GROQ_API_KEY) if GROQ_API_KEY else None

def ask_groq_llm(prompt):
    if not client:
        raise ValueError("GROQ_API_KEY is not set in the .env file")

    response = client.chat.completions.create(
        messages=[
            {
                "role": "user",
                "content": prompt,
            }
        ],
        model=LLM_MODEL,
    )
    
    return response.choices[0].message.content
