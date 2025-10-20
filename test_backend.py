#!/usr/bin/env python3
"""
Test script to verify the Kabel Interview Prep backend is working correctly
"""

import requests
import json
import sys

BASE_URL = "http://localhost:8000"

def test_health_check():
    """Test the health check endpoint"""
    print("🔍 Testing health check...")
    try:
        response = requests.get(f"{BASE_URL}/health")
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Health check passed: {data}")
            return True
        else:
            print(f"❌ Health check failed: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ Health check error: {e}")
        return False

def test_questions_endpoint():
    """Test the questions endpoint"""
    print("\n🔍 Testing questions endpoint...")
    try:
        response = requests.get(f"{BASE_URL}/api/v1/interview-prep/questions/categories")
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Questions endpoint working: Found {len(data.get('categories', []))} categories")
            return True
        else:
            print(f"❌ Questions endpoint failed: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ Questions endpoint error: {e}")
        return False

def test_session_creation():
    """Test session creation"""
    print("\n🔍 Testing session creation...")
    try:
        # First get a question ID
        response = requests.get(f"{BASE_URL}/api/v1/interview-prep/questions/")
        if response.status_code != 200:
            print(f"❌ Cannot get questions: {response.status_code}")
            return False
        
        questions = response.json()
        if not questions.get('questions') or len(questions['questions']) == 0:
            print("❌ No questions available for testing")
            return False
        
        question_id = questions['questions'][0]['id']
        print(f"📝 Using question ID: {question_id}")
        
        # Create a session
        response = requests.post(f"{BASE_URL}/api/v1/interview-prep/feedback/sessions?question_id={question_id}")
        if response.status_code == 200:
            data = response.json()
            session_id = data['session_id']
            print(f"✅ Session created: {session_id}")
            return session_id
        else:
            print(f"❌ Session creation failed: {response.status_code}")
            print(f"Response: {response.text}")
            return False
    except Exception as e:
        print(f"❌ Session creation error: {e}")
        return False

def test_answer_submission(session_id):
    """Test answer submission"""
    print("\n🔍 Testing answer submission...")
    try:
        # Get question ID from session
        response = requests.get(f"{BASE_URL}/api/v1/interview-prep/feedback/sessions/{session_id}")
        if response.status_code != 200:
            print(f"❌ Cannot get session: {response.status_code}")
            return False
        
        session = response.json()
        question_id = session['question_id']
        
        # Submit an answer
        answer_data = {
            "question_id": question_id,
            "user_answer": "This is a test answer to verify the system is working correctly. I would approach this problem by first understanding the requirements, then designing a solution, and finally implementing it with proper testing.",
            "time_taken_seconds": 120,
            "session_id": session_id,
            "attempt_number": 1
        }
        
        response = requests.post(
            f"{BASE_URL}/api/v1/interview-prep/feedback/submit-answer",
            json=answer_data
        )
        
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Answer submitted successfully")
            print(f"📊 Overall score: {data['feedback']['overall_score']}/5")
            return True
        else:
            print(f"❌ Answer submission failed: {response.status_code}")
            print(f"Response: {response.text}")
            return False
    except Exception as e:
        print(f"❌ Answer submission error: {e}")
        return False

def test_session_completion(session_id):
    """Test session completion"""
    print("\n🔍 Testing session completion...")
    try:
        response = requests.post(f"{BASE_URL}/api/v1/interview-prep/feedback/sessions/{session_id}/complete")
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Session completed: {data['message']}")
            return True
        else:
            print(f"❌ Session completion failed: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ Session completion error: {e}")
        return False

def test_history_endpoint():
    """Test history endpoint"""
    print("\n🔍 Testing history endpoint...")
    try:
        response = requests.get(f"{BASE_URL}/api/v1/interview-prep/history/sessions?limit=5&user_id=keith")
        if response.status_code == 200:
            data = response.json()
            print(f"✅ History endpoint working: Found {len(data)} sessions")
            return True
        else:
            print(f"❌ History endpoint failed: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ History endpoint error: {e}")
        return False

def main():
    """Run all tests"""
    print("🚀 Starting Kabel Interview Prep Backend Tests")
    print("=" * 50)
    
    tests_passed = 0
    total_tests = 6
    
    # Test 1: Health check
    if test_health_check():
        tests_passed += 1
    
    # Test 2: Questions endpoint
    if test_questions_endpoint():
        tests_passed += 1
    
    # Test 3: Session creation
    session_id = test_session_creation()
    if session_id:
        tests_passed += 1
        
        # Test 4: Answer submission
        if test_answer_submission(session_id):
            tests_passed += 1
        
        # Test 5: Session completion
        if test_session_completion(session_id):
            tests_passed += 1
    
    # Test 6: History endpoint
    if test_history_endpoint():
        tests_passed += 1
    
    print("\n" + "=" * 50)
    print(f"🏁 Test Results: {tests_passed}/{total_tests} tests passed")
    
    if tests_passed == total_tests:
        print("🎉 All tests passed! The backend is working correctly.")
        return 0
    else:
        print("⚠️  Some tests failed. Check the output above for details.")
        return 1

if __name__ == "__main__":
    sys.exit(main())

