import pytest
from auth import create_access_token, verify_password, get_password_hash

def test_password_hashing():
    """Test password hashing and verification."""
    password = "test_password_123"
    hashed = get_password_hash(password)
    
    # Check password doesn't match hash directly
    assert password != hashed
    
    # Check verification works
    assert verify_password(password, hashed) == True
    assert verify_password("wrong_password", hashed) == False

def test_jwt_token_creation():
    """Test JWT token creation."""
    data = {"sub": "testuser"}
    token = create_access_token(data)
    
    assert token is not None
    assert isinstance(token, str)
    assert len(token) > 0
