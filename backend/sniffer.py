from scapy.all import sniff, IP, TCP, UDP
import time
import threading
import queue

class AsyncSniffer:
    def __init__(self):
        self.is_running = False
        self.thread = None
        self.packet_queue = queue.Queue()

    def start(self):
        if self.is_running:
            return
        self.is_running = True
        # Clear queue on start
        with self.packet_queue.mutex:
            self.packet_queue.queue.clear()
            
        self.thread = threading.Thread(target=self._sniff_loop, daemon=True)
        self.thread.start()

    def stop(self):
        self.is_running = False
        if self.thread:
            self.thread.join(timeout=1.0)

    def _sniff_loop(self):
        def packet_callback(packet):
            if not self.is_running:
                return False 
                
            if IP in packet:
                try:
                    packet_data = {
                        "timestamp": time.time(),
                        "src": packet[IP].src,
                        "dst": packet[IP].dst,
                        "protocol": int(packet[IP].proto),
                        "length": len(packet),
                        "summary": packet.summary()
                    }
                    self.packet_queue.put(packet_data)
                except Exception as e:
                    print(f"Error processing packet: {e}")

        # Sniff in short bursts to check is_running
        while self.is_running:
            try:
                sniff(prn=packet_callback, store=False, count=10, timeout=1)
            except Exception as e:
                print(f"Sniff error: {e}. Switching to MOCK mode.")
                self._mock_loop()
                break

    def _mock_loop(self):
        import random
        print("Starting Mock Sniffer...")
        while self.is_running:
            time.sleep(0.5)
            src = f"192.168.1.{random.randint(1, 255)}"
            dst = f"10.0.0.{random.randint(1, 255)}"
            proto = random.choice([6, 17]) # TCP, UDP
            length = random.randint(64, 1500)
            
            packet_data = {
                "timestamp": time.time(),
                "src": src,
                "dst": dst,
                "protocol": proto,
                "length": length,
                "summary": f"Mock Packet: {src} > {dst} Proto={proto} Len={length}"
            }
            self.packet_queue.put(packet_data)

sniffer = AsyncSniffer()
