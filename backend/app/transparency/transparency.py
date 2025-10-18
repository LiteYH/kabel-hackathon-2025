import json
import os
from google import genai
from dotenv import load_dotenv

load_dotenv()

script_dir = os.path.dirname(os.path.abspath(__file__))
roles_path = os.path.join(script_dir, "roles.json")
candidate_path = os.path.join(script_dir,"candidate.json")

with open(roles_path, "r", encoding="utf-8") as f:
    ROLES = json.load(f)

with open(candidate_path, "r", encoding="utf-8") as f:
    CANDIDATE = json.load(f)

# Tester method for json file import
#for i in range(len(ROLES)):
#    print (ROLES[i])

def generate_analysis():
    prompt =f"""
    The candidate {CANDIDATE["name"]} have these skills: {CANDIDATE["skills"]}.
    Here provided some job roles: {ROLES}

    Based on this information, which role might suit the user best, and why?
    Give a short, friendly explanation.
    """

    api_key = os.getenv("GEMINI_API_KEY")
    client = genai.Client(api_key=api_key)

    response = client.models.generate_content(
        model="gemini-2.5-flash", contents=prompt
    )
    return (response.text)

