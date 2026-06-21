from deepseek_client import ask_llm
import requests

def test_llm():
    print("Testing connection to DeepSeek LLM via Ngrok...")
    test_prompt = "Hello, this is a test prompt. Reply with 'Connection successful!'"
    
    try:
        response = ask_llm(test_prompt)
        print("\n--- LLM Response ---")
        print(response)
        print("--------------------")
        print("\n[SUCCESS] LLM is working properly!")
    except requests.exceptions.HTTPError as e:
        print(f"\n[ERROR] HTTP Error connecting to LLM: {e}")
        print(f"Server Details: {e.response.text}")
    except Exception as e:
        print(f"\n[ERROR] Error connecting to LLM: {e}")
        print("Please check if your Ngrok tunnel is running and NGROK_URL is correct in the .env file.")

if __name__ == "__main__":
    test_llm()
