from scapy.all import sniff
import sys

print("Sniffing...")
try:
    pkts = sniff(count=1, timeout=5)
    print(f"Captured {len(pkts)} packets")
    if len(pkts) > 0:
        print(pkts[0].summary())
except Exception as e:
    print(f"Error: {e}")
    sys.exit(1)
