import requests
import sys
import time

BASE_URL = "http://localhost:8000"

def test_auth():
    # 1. Register
    print("Testing Registration...")
    username = "testuser" + str(int(time.time()))
    email = f"{username}@example.com"
    password = "password123"
    
    payload = {
        "username": username,
        "email": email,
        "password": password
    }
    
    response = requests.post(f"{BASE_URL}/auth/register", json=payload)
    if response.status_code != 200:
        print(f"Registration failed: {response.text}")
        sys.exit(1)
    
    token = response.json()["access_token"]
    print(f"Registration successful. Token: {token[:10]}...")
    
    # 2. Login
    print("Testing Login...")
    login_data = {
        "username": username,
        "password": password
    }
    response = requests.post(f"{BASE_URL}/auth/login", data=login_data)
    if response.status_code != 200:
        print(f"Login failed: {response.text}")
        sys.exit(1)
        
    token = response.json()["access_token"]
    print(f"Login successful. Token: {token[:10]}...")

if __name__ == "__main__":
    test_auth()
