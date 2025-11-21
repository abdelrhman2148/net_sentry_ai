import requests
import sys
import time

BASE_URL = "http://localhost:8001"

def test_threat():
    # 1. Register/Login to get token
    print("Authenticating...")
    username = "threatuser" + str(int(time.time()))
    password = "password123"
    
    # Register
    requests.post(f"{BASE_URL}/auth/register", json={"username": username, "email": f"{username}@example.com", "password": password})
    
    # Login
    response = requests.post(f"{BASE_URL}/auth/login", data={"username": username, "password": password})
    if response.status_code != 200:
        print(f"Login failed: {response.text}")
        sys.exit(1)
        
    token = response.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}
    print("Authenticated.")
    
    # 2. Test Threat Endpoint
    print("Testing Threat Endpoint...")
    ip = "8.8.8.8"
    response = requests.get(f"{BASE_URL}/threat/ip/{ip}", headers=headers)
    
    if response.status_code == 200:
        data = response.json()
        print(f"Threat Check for {ip}: {data}")
        if data["ip"] == ip:
            print("Success!")
        else:
            print("Failed: IP mismatch")
    else:
        print(f"Failed: {response.status_code} - {response.text}")

if __name__ == "__main__":
    test_threat()
