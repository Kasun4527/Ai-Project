import os
import requests
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

NGROK_URL = os.getenv("NGROK_URL")
LLM_MODEL = os.getenv("LLM_MODEL", "DeepSeek-R1-Distill-Qwen-14B")
MAX_TOKENS = int(os.getenv("MAX_TOKENS", "32000")) # Output token limit

def ask_llm(prompt):
    if not NGROK_URL:
        raise ValueError("NGROK_URL is not set in the .env file")

    response = requests.post(
        NGROK_URL,
        json={
            "instruction": prompt,
            "model": LLM_MODEL,
            "max_tokens": MAX_TOKENS, # Common parameter name for output limit
        }
    )

    response.raise_for_status()
    data = response.json()
    return data.get("response", data.get("answer", data.get("output", data)))
