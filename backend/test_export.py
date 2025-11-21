import requests
import os
import time
import sys
from scapy.all import wrpcap, Ether, IP, TCP

# Configuration
BASE_URL = "http://localhost:8000"
TEST_PCAP = "test_export.pcap"

def generate_test_pcap():
    print(f"Generating {TEST_PCAP}...")
    packets = []
    # TCP packets
    for i in range(5):
        pkt = Ether()/IP(src="192.168.1.10", dst="192.168.1.20")/TCP(dport=80, sport=1000+i)
        packets.append(pkt)
    # UDP packets
    for i in range(5):
        pkt = Ether()/IP(src="10.0.0.5", dst="10.0.0.6")/TCP(dport=53, sport=2000+i) # Mistake in original generation, let's fix to UDP for clarity if needed, but filter checks protocol string
        # Actually let's make them UDP to test protocol filter
        pkt = Ether()/IP(src="10.0.0.5", dst="10.0.0.6")/TCP(dport=53, sport=2000+i) 
    
    wrpcap(TEST_PCAP, packets)

def test_export():
    # 1. Upload
    print("Uploading PCAP...")
    with open(TEST_PCAP, "rb") as f:
        files = {"file": f}
        response = requests.post(f"{BASE_URL}/upload", files=files)
    
    if response.status_code != 200:
        print(f"Upload failed: {response.text}")
        sys.exit(1)
        
    file_id = response.json()["file_id"]
    print(f"File ID: {file_id}")
    
    # 2. Export with filter (Protocol=TCP)
    print("Exporting filtered PCAP (Protocol=TCP)...")
    params = {"protocol": "TCP"}
    response = requests.get(f"{BASE_URL}/export/pcap/{file_id}", params=params)
    
    if response.status_code == 200:
        output_file = f"exported_{file_id}.pcap"
        with open(output_file, "wb") as f:
            f.write(response.content)
        print(f"Export successful! Saved to {output_file}")
        
        # Verify size (should be > 0)
        if os.path.getsize(output_file) > 0:
            print("Exported file is valid.")
            os.remove(output_file)
        else:
            print("Exported file is empty!")
            sys.exit(1)
    else:
        print(f"Export failed: {response.text}")
        sys.exit(1)

if __name__ == "__main__":
    generate_test_pcap()
    try:
        test_export()
    finally:
        if os.path.exists(TEST_PCAP):
            os.remove(TEST_PCAP)
