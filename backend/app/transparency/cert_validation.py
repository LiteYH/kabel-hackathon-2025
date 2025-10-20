from langchain_google_genai import ChatGoogleGenerativeAI
from app.transparency.utils.file_utils import read_and_validate_certificate
from app.transparency.utils.tavily_utils import fetch_field_knowledge
from app.transparency.utils.quiz_utils import generate_quiz
import os
from dotenv import load_dotenv

load_dotenv()

llm = ChatGoogleGenerativeAI(
    model="gemini-2.5-flash-lite",
    google_api_key=os.getenv("GEMINI_API_KEY"),
    temperature=0.7
)

def run_agent(user_query: str, file_path: str = None, cert_description: str = None):
    """
    Main agent flow:
    1. Read & validate certificate
    2. If valid, extract field and use Tavily for knowledge
    3. Generate quiz using Gemini
    """
    # Step 1: Parse certificate or description
    cert_info = read_and_validate_certificate(file_path, cert_description)
    if not cert_info["is_valid"]:
        return f"❌ Invalid certificate: {cert_info['error']}"

    field = cert_info["field"]
    print(f"✅ Certificate field detected: {field}")

    # Step 2: Research with Tavily
    print("🔍 Gathering web knowledge via Tavily...")
    knowledge = fetch_field_knowledge(field)
    if not knowledge:
        return "⚠️ Could not retrieve information from Tavily."

    # Step 3: Generate quiz with Gemini
    print("🧠 Generating quiz...")
    quiz = generate_quiz(llm, field, knowledge)

    return quiz
