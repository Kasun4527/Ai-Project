import os
from dotenv import load_dotenv
from crewai_tools import SerperDevTool

# Load environment variables from .env file
load_dotenv()

if not os.getenv("SERPER_API_KEY"):
    raise ValueError("SERPER_API_KEY is not set in the .env file. Please add it to use the Google Search tool.")

search_tool = SerperDevTool()

