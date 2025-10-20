from PyPDF2 import PdfReader
import os
import re


def read_and_validate_certificate(file_path=None, description=None):
    """
    Reads and validates a certificate from file or description.
    For demo: just extract keywords like 'Cybersecurity', 'AWS', etc.
    """
    text = ""
    if file_path and os.path.exists(file_path):
        try:
            reader = PdfReader(file_path)
            for page in reader.pages:
                text += page.extract_text()
        except Exception as e:
            return {"is_valid": False, "error": f"Failed to read file: {e}"}
    elif description:
        text = description
    else:
        return {"is_valid": False, "error": "No input provided"}
    
    # Simple field extraction (MVP approach)
    text_lower = text.lower()
    
    # Define field keywords
    fields_map = {
        "cybersecurity": ["cybersecurity", "cyber security", "security+", "cissp", "ceh"],
        "cloud": ["aws", "azure", "gcp", "cloud", "certified solutions architect"],
        "data science": ["data science", "machine learning", "ml", "data analyst", "analytics"],
        "web development": ["web development", "javascript", "react", "node.js", "full stack"],
        "python": ["python", "django", "flask", "pandas"],
        "networking": ["network", "ccna", "cisco", "routing", "switching"],
    }
    
    # Find matching field
    detected_field = None
    for field, keywords in fields_map.items():
        if any(keyword in text_lower for keyword in keywords):
            detected_field = field
            break
    
    if not detected_field:
        return {"is_valid": False, "error": "Could not identify certificate field"}
    
    return {
        "is_valid": True,
        "field": detected_field,
        "raw_text": text[:500]  # First 500 chars for reference
    }