import json


def generate_quiz(llm, field, knowledge):
    """
    Generate a quiz using the LLM based on the field and knowledge provided.
    Returns structured JSON format with questions, options, and correct answers.
    """
    prompt = f"""
You are an expert quiz creator. Based on the field "{field}" and this information:

{knowledge}

Generate a 5-question multiple-choice quiz with answers.
Each question should test practical knowledge in the field.

IMPORTANT: Return ONLY valid JSON in the following format (no markdown, no code blocks):
{{
  "questions": [
    {{
      "id": 1,
      "question": "What is...?",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctAnswer": 0,
      "explanation": "Brief explanation of why this is correct"
    }}
  ]
}}

The correctAnswer field should be the index (0-3) of the correct option.
Generate exactly 5 questions covering different aspects of {field}.
"""
    response = llm.invoke(prompt).content
    
    # Clean up response if it contains markdown code blocks
    response = response.strip()
    if response.startswith("```json"):
        response = response[7:]
    if response.startswith("```"):
        response = response[3:]
    if response.endswith("```"):
        response = response[:-3]
    response = response.strip()
    
    # Parse and return JSON
    try:
        quiz_data = json.loads(response)
        print(f"✅ Quiz data parsed successfully. Questions: {len(quiz_data.get('questions', []))}")
        return quiz_data
    except json.JSONDecodeError as e:
        print(f"⚠️ JSON decode error: {str(e)}")
        print(f"Raw response: {response[:500]}")
        # Fallback: return a simple structure
        return {
            "questions": [
                {
                    "id": 1,
                    "question": "Quiz generation format error. Please try again.",
                    "options": ["A", "B", "C", "D"],
                    "correctAnswer": 0,
                    "explanation": "There was an error generating the quiz."
                }
            ]
        }


def validate_answer(llm, question, user_answer, correct_answer, explanation):
    """
    Use LLM to validate and provide feedback on a user's answer.
    """
    prompt = f"""
You are a helpful teacher evaluating a student's answer.

Question: {question}
Correct Answer: {correct_answer}
User's Answer: {user_answer}
Explanation: {explanation}

Analyze the user's answer and provide feedback in JSON format:
{{
  "isCorrect": true/false,
  "feedback": "Brief encouraging feedback (2-3 sentences)"
}}

If the user's answer matches the correct answer, set isCorrect to true and provide positive reinforcement.
If incorrect, set isCorrect to false and gently explain why, then guide them to the correct answer.
"""
    response = llm.invoke(prompt).content
    
    # Clean up response
    response = response.strip()
    if response.startswith("```json"):
        response = response[7:]
    if response.startswith("```"):
        response = response[3:]
    if response.endswith("```"):
        response = response[:-3]
    response = response.strip()
    
    try:
        return json.loads(response)
    except json.JSONDecodeError:
        # Fallback response
        is_correct = user_answer.strip() == correct_answer.strip()
        return {
            "isCorrect": is_correct,
            "feedback": "Good try! " + explanation if not is_correct else "Correct! " + explanation
        }


def generate_quiz_summary(llm, questions_data, field):
    """
    Generate a personalized summary of the quiz results.
    """
    total = len(questions_data)
    correct = sum(1 for q in questions_data if q.get("isCorrect", False))
    score_percentage = (correct / total * 100) if total > 0 else 0
    
    prompt = f"""
You are a supportive learning coach. A student just completed a quiz on {field}.

Results:
- Total Questions: {total}
- Correct Answers: {correct}
- Score: {score_percentage:.1f}%

Questions and Results:
{json.dumps(questions_data, indent=2)}

Provide a personalized, encouraging summary in JSON format:
{{
  "overallFeedback": "2-3 sentences of overall performance feedback",
  "strengths": ["strength 1", "strength 2"],
  "areasToImprove": ["area 1", "area 2"],
  "recommendations": "Specific study recommendations based on their performance"
}}

Be encouraging regardless of score. Focus on growth mindset and specific actions they can take.
"""
    response = llm.invoke(prompt).content
    
    # Clean up response
    response = response.strip()
    if response.startswith("```json"):
        response = response[7:]
    if response.startswith("```"):
        response = response[3:]
    if response.endswith("```"):
        response = response[:-3]
    response = response.strip()
    
    try:
        summary = json.loads(response)
        summary["score"] = score_percentage
        summary["correct"] = correct
        summary["total"] = total
        return summary
    except json.JSONDecodeError:
        return {
            "score": score_percentage,
            "correct": correct,
            "total": total,
            "overallFeedback": f"You scored {correct}/{total}. Keep learning!",
            "strengths": ["Attempting all questions"],
            "areasToImprove": ["Review the topics you missed"],
            "recommendations": f"Continue studying {field} concepts."
        }
