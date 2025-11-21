from scapy.all import wrpcap, Ether, IP, TCP, UDP
import random

def generate_pcap(filename="test_traffic.pcap", count=100):
    packets = []
    for _ in range(count):
        src_ip = f"192.168.1.{random.randint(1, 20)}"
        dst_ip = f"10.0.0.{random.randint(1, 5)}"
        
        # Randomly choose TCP or UDP
        if random.random() > 0.3:
            proto = TCP(sport=random.randint(1024, 65535), dport=random.choice([80, 443, 22, 8080]))
        else:
            proto = UDP(sport=random.randint(1024, 65535), dport=53)
            
        pkt = Ether() / IP(src=src_ip, dst=dst_ip) / proto / "Payload data for testing"
        packets.append(pkt)
        
    wrpcap(filename, packets)
    print(f"Generated {filename} with {count} packets.")

if __name__ == "__main__":
    generate_pcap()
