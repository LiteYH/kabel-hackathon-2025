#!/usr/bin/env python3
"""
Test script to verify the Mock Interview functionality is working correctly
"""

import requests
import json
import sys
import time

BASE_URL = "http://localhost:8000"

def test_mock_interview_creation():
    """Test creating a mock interview session"""
    print("🔍 Testing mock interview creation...")
    try:
        response = requests.post(f"{BASE_URL}/api/v1/interview-prep/mock-interview/create", json={
            "job_title": "Software Engineer",
            "company": "Tech Corp"
        })
        
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Mock interview created: {data['session_id']}")
            print(f"📝 Job: {data['job_title']} at {data['company']}")
            print(f"❓ Questions: {data['total_questions']}")
            return data['session_id']
        else:
            print(f"❌ Mock interview creation failed: {response.status_code}")
            print(f"Response: {response.text}")
            return None
    except Exception as e:
        print(f"❌ Mock interview creation error: {e}")
        return None

def test_submit_answers(session_id):
    """Test submitting answers for all questions"""
    print("\n🔍 Testing answer submission...")
    
    # Get session details first
    try:
        response = requests.get(f"{BASE_URL}/api/v1/interview-prep/mock-interview/session/{session_id}")
        if response.status_code != 200:
            print(f"❌ Cannot get session details: {response.status_code}")
            return False
        
        session = response.json()
        questions = session['questions']
        print(f"📝 Found {len(questions)} questions to answer")
        
        # Submit answers for each question
        for i, question in enumerate(questions):
            print(f"\n📝 Answering question {i+1}: {question['text'][:50]}...")
            
            # Create a realistic answer based on question type
            if "yourself" in question['text'].lower():
                answer = "I'm Keith, a hackathon-heavy CS student with 3 victories including winning UMHackathon 2025 with a quant trading machine using HMM models. I led teams to build blockchain solutions with zkLogin authentication and healthcare automation prototypes. I'm interested in this role because I want to apply my technical leadership and system integration skills to solve real-world problems."
            elif "challenge" in question['text'].lower():
                answer = "In UMHackathon 2025, I faced the challenge of aligning noisy financial time-series data with transaction timestamps in our HMM model. The problem was making the model robust against sudden market shocks. As team lead, I coordinated our math specialist, execution logic developer, and backtesting expert. We broke the system into Analysis, Action, and Backtesting components. I managed the integration to ensure our HMM outputs made sense in trading scenarios. We won the hackathon with a working trading machine that generated realistic trade signals."
            elif "team" in question['text'].lower():
                answer = "During the Embedded LLM Competition, I worked with a team member who was struggling with frontend-backend integration. As team lead, I took the initiative to debug the connections between frontend, backend, database, and LLM service. I set up the overall n8n workflow and spent time helping them understand the data flow. Instead of taking over their work, I provided guidance and pair programming sessions. We successfully reached the finals with a working end-to-end healthcare automation system."
            elif "technical" in question['text'].lower():
                answer = "I've worked on several complex technical projects. At UMHackathon 2025, I designed a quantitative trading system using Hidden Markov Models for Bitcoin price prediction. The technical challenges included time-series alignment, model optimization, and real-time trading simulation. I coordinated the integration of statistical analysis, execution logic, and backtesting components. The system successfully generated trade signals and won the hackathon. At DevMatch APU 2025, I architected a zkLogin authentication system for a blockchain marketplace, creating a Web2-like experience with blockchain security guarantees."
            else:
                answer = "Based on my hackathon experience, I would approach this by first understanding the requirements and constraints, then breaking the problem into manageable components. I would leverage my experience with system integration, technical leadership, and cross-functional team coordination to ensure successful implementation."
            
            # Submit the answer
            response = requests.post(f"{BASE_URL}/api/v1/interview-prep/mock-interview/submit-answer", json={
                "session_id": session_id,
                "question_index": i,
                "answer": answer,
                "time_taken_seconds": 120
            })
            
            if response.status_code == 200:
                print(f"✅ Answer {i+1} submitted successfully")
            else:
                print(f"❌ Answer {i+1} submission failed: {response.status_code}")
                print(f"Response: {response.text}")
                return False
        
        return True
        
    except Exception as e:
        print(f"❌ Answer submission error: {e}")
        return False

def test_complete_interview(session_id):
    """Test completing the mock interview and getting AI feedback"""
    print("\n🔍 Testing interview completion...")
    try:
        response = requests.post(f"{BASE_URL}/api/v1/interview-prep/mock-interview/complete", 
                                json={"session_id": session_id})
        
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Interview completed successfully")
            print(f"📊 Overall Score: {data['overall_score']:.1f}/5")
            print(f"📈 Question Scores: {data['question_scores']}")
            print(f"💪 Strengths: {data['strengths']}")
            print(f"🎯 Improvement Areas: {data['improvement_areas']}")
            print(f"⏱️  Total Time: {data['total_time_minutes']} minutes")
            print(f"📝 Summary: {data['feedback_summary'][:100]}...")
            return True
        else:
            print(f"❌ Interview completion failed: {response.status_code}")
            print(f"Response: {response.text}")
            return False
    except Exception as e:
        print(f"❌ Interview completion error: {e}")
        return False

def test_get_report(session_id):
    """Test getting detailed interview report"""
    print("\n🔍 Testing interview report retrieval...")
    try:
        response = requests.get(f"{BASE_URL}/api/v1/interview-prep/mock-interview/session/{session_id}/report")
        
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Interview report retrieved successfully")
            print(f"📊 Session Info: {data['session_info']['job_title']} at {data['session_info']['company']}")
            print(f"🎯 Overall Performance: {data['overall_performance']['overall_score']:.1f}/5")
            print(f"❓ Questions Answered: {len(data['question_details'])}")
            
            # Show first question details
            if data['question_details']:
                first_q = data['question_details'][0]
                print(f"\n📝 First Question Analysis:")
                print(f"   Question: {first_q['question_text'][:60]}...")
                print(f"   Score: {first_q['score']}/5")
                print(f"   Technical: {first_q['feedback']['technical_accuracy']}/5")
                print(f"   Structure: {first_q['feedback']['structure_clarity']}/5")
                print(f"   Assessment: {first_q['feedback']['overall_assessment'][:80]}...")
            
            return True
        else:
            print(f"❌ Report retrieval failed: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ Report retrieval error: {e}")
        return False

def test_get_history():
    """Test getting mock interview history"""
    print("\n🔍 Testing mock interview history...")
    try:
        response = requests.get(f"{BASE_URL}/api/v1/interview-prep/mock-interview/history?limit=5")
        
        if response.status_code == 200:
            data = response.json()
            print(f"✅ History retrieved successfully")
            print(f"📚 Found {len(data)} recent mock interview sessions")
            
            for session in data:
                print(f"   • {session['job_title']} at {session['company']} - Score: {session['overall_score']:.1f}/5")
            
            return True
        else:
            print(f"❌ History retrieval failed: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ History retrieval error: {e}")
        return False

def test_integrated_history():
    """Test that mock interviews appear in the main history endpoint"""
    print("\n🔍 Testing integrated history (mock interviews in main history)...")
    try:
        response = requests.get(f"{BASE_URL}/api/v1/interview-prep/history/sessions?limit=10&user_id=keith")
        
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Integrated history retrieved successfully")
            print(f"📚 Found {len(data)} total sessions (practice + mock interviews)")
            
            mock_interviews = [s for s in data if s.get('question_category') == 'mock_interview']
            print(f"🎭 Mock interviews in history: {len(mock_interviews)}")
            
            for session in data[:3]:  # Show first 3 sessions
                category = session.get('question_category', 'practice')
                score = session.get('best_score', 0)
                print(f"   • {category}: {session['question_prompt'][:50]}... - Score: {score:.1f}/5")
            
            return True
        else:
            print(f"❌ Integrated history failed: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ Integrated history error: {e}")
        return False

def main():
    """Run all mock interview tests"""
    print("🚀 Starting Mock Interview Tests")
    print("=" * 50)
    
    tests_passed = 0
    total_tests = 6
    
    # Test 1: Create mock interview
    session_id = test_mock_interview_creation()
    if session_id:
        tests_passed += 1
        
        # Test 2: Submit answers
        if test_submit_answers(session_id):
            tests_passed += 1
            
            # Test 3: Complete interview
            if test_complete_interview(session_id):
                tests_passed += 1
                
                # Test 4: Get report
                if test_get_report(session_id):
                    tests_passed += 1
    
    # Test 5: Get history
    if test_get_history():
        tests_passed += 1
    
    # Test 6: Integrated history
    if test_integrated_history():
        tests_passed += 1
    
    print("\n" + "=" * 50)
    print(f"🏁 Mock Interview Test Results: {tests_passed}/{total_tests} tests passed")
    
    if tests_passed == total_tests:
        print("🎉 All mock interview tests passed! The system is working correctly.")
        return 0
    else:
        print("⚠️  Some mock interview tests failed. Check the output above for details.")
        return 1

if __name__ == "__main__":
    sys.exit(main())
