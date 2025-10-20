"""
Test script for transparency features
Run this to verify backend is working correctly
"""
import sys
import os

# Add parent directory to path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from app.transparency.utils.file_utils import read_and_validate_certificate
from app.transparency.transparency import generate_analysis

def test_certificate_validation():
    """Test certificate validation with text description"""
    print("\n=== Testing Certificate Validation ===")
    
    # Test 1: Valid certificate description
    print("\n1. Testing with AWS certificate description...")
    result = read_and_validate_certificate(
        description="AWS Certified Solutions Architect - Associate certification covering cloud infrastructure"
    )
    print(f"Result: {result}")
    assert result["is_valid"], "Should validate AWS certificate"
    print("✅ AWS certificate validation passed")
    
    # Test 2: Valid Python certificate
    print("\n2. Testing with Python certificate description...")
    result = read_and_validate_certificate(
        description="Python Programming Certification covering Django and Flask frameworks"
    )
    print(f"Result: {result}")
    assert result["is_valid"], "Should validate Python certificate"
    print("✅ Python certificate validation passed")
    
    # Test 3: Invalid certificate
    print("\n3. Testing with invalid certificate...")
    result = read_and_validate_certificate(
        description="Random text that doesn't match any field"
    )
    print(f"Result: {result}")
    assert not result["is_valid"], "Should reject invalid certificate"
    print("✅ Invalid certificate rejection passed")
    
    # Test 4: No input
    print("\n4. Testing with no input...")
    result = read_and_validate_certificate()
    print(f"Result: {result}")
    assert not result["is_valid"], "Should reject when no input provided"
    print("✅ No input rejection passed")


def test_role_matching():
    """Test role matching analysis"""
    print("\n\n=== Testing Role Matching ===")
    
    print("\nGenerating role matching analysis...")
    try:
        analysis = generate_analysis()
        print(f"Analysis generated successfully!")
        print(f"Analysis preview: {analysis[:200]}...")
        print("✅ Role matching passed")
    except Exception as e:
        print(f"❌ Role matching failed: {e}")
        raise


def main():
    print("=" * 60)
    print("TRANSPARENCY FEATURE TEST SUITE")
    print("=" * 60)
    
    try:
        # Test certificate validation
        test_certificate_validation()
        
        # Test role matching (requires API key)
        print("\n" + "=" * 60)
        print("Testing role matching (requires GEMINI_API_KEY)...")
        print("=" * 60)
        
        if os.getenv("GEMINI_API_KEY"):
            test_role_matching()
        else:
            print("⚠️  Skipping role matching test (GEMINI_API_KEY not set)")
        
        print("\n" + "=" * 60)
        print("✅ ALL TESTS PASSED!")
        print("=" * 60)
        
    except Exception as e:
        print("\n" + "=" * 60)
        print(f"❌ TEST FAILED: {e}")
        print("=" * 60)
        sys.exit(1)


if __name__ == "__main__":
    main()
