import requests
import os
import sys
import json
import time

# Configuration
BASE_URL = "http://localhost:8000"
PCAP_FILE = "test_traffic.pcap"

def generate_pcap_if_needed():
    if not os.path.exists(PCAP_FILE):
        print(f"Generating {PCAP_FILE}...")
        try:
            from generate_pcap import generate_pcap
            generate_pcap(PCAP_FILE, count=50)
        except ImportError:
            print("Error: generate_pcap.py not found or scapy not installed.")
            sys.exit(1)

def test_upload():
    print("\n--- Testing /upload ---")
    with open(PCAP_FILE, "rb") as f:
        files = {"file": (PCAP_FILE, f, "application/vnd.tcpdump.pcap")}
        response = requests.post(f"{BASE_URL}/upload", files=files)
    
    if response.status_code == 200:
        data = response.json()
        print("Upload successful!")
        print(f"File ID: {data.get('file_id')}")
        return data
    else:
        print(f"Upload failed: {response.status_code} - {response.text}")
        sys.exit(1)

def test_analyze(stats):
    print("\n--- Testing /analyze ---")
    response = requests.post(f"{BASE_URL}/analyze", json=stats)
    
    if response.status_code == 200:
        data = response.json()
        print("Analysis successful!")
        print(f"Severity: {data.get('severity')}")
        print(f"Summary: {data.get('summary')[:100]}...")
        return data
    else:
        print(f"Analysis failed: {response.status_code} - {response.text}")
        sys.exit(1)

def test_chat(context):
    print("\n--- Testing /api/chat ---")
    payload = {
        "message": "What is the severity of this traffic and why?",
        "context": context
    }
    response = requests.post(f"{BASE_URL}/api/chat", json=payload)
    
    if response.status_code == 200:
        data = response.json()
        print("Chat successful!")
        print(f"Response: {data.get('response')[:150]}...")
    else:
        print(f"Chat failed: {response.status_code} - {response.text}")
        sys.exit(1)

def main():
    print("Starting full flow test...")
    generate_pcap_if_needed()
    
    # 1. Upload
    stats = test_upload()
    
    # 2. Analyze
    analysis_result = test_analyze(stats)
    
    # 3. Chat (using stats as context)
    test_chat(stats)
    
    print("\nFull flow test completed successfully!")

if __name__ == "__main__":
    main()
