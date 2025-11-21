import asyncio
import random
import time
from typing import List, Dict, Any
from datetime import datetime

class SimulationEngine:
    def __init__(self):
        self.active_simulation = None
        self.is_running = False
        self._tasks = []
        self.packet_queue = asyncio.Queue()

    async def start_simulation(self, scenario_type: str, target_ip: str = "192.168.1.100"):
        if self.is_running:
            await self.stop_simulation()
        
        self.is_running = True
        self.active_simulation = {
            "type": scenario_type,
            "start_time": datetime.now().isoformat(),
            "target": target_ip,
            "status": "running"
        }
        
        # Start the packet generation task
        task = asyncio.create_task(self._generate_traffic(scenario_type, target_ip))
        self._tasks.append(task)
        return {"status": "started", "scenario": scenario_type}

    async def stop_simulation(self):
        self.is_running = False
        for task in self._tasks:
            task.cancel()
        self._tasks = []
        
        # Clear queue
        while not self.packet_queue.empty():
            try:
                self.packet_queue.get_nowait()
            except asyncio.QueueEmpty:
                break
                
        self.active_simulation = None
        return {"status": "stopped"}

    async def _generate_traffic(self, scenario_type: str, target_ip: str):
        """
        Generates synthetic packets based on the scenario.
        This is a generator that yields packets to be consumed by the websocket broadcaster.
        """
        try:
            while self.is_running:
                packets = []
                
                if scenario_type == "ddos":
                    # High volume, many sources, single target
                    count = random.randint(50, 200)
                    for _ in range(count):
                        src = f"{random.randint(1, 255)}.{random.randint(1, 255)}.{random.randint(1, 255)}.{random.randint(1, 255)}"
                        packets.append(self._create_packet(src, target_ip, "TCP", 64))
                        
                elif scenario_type == "botnet":
                    # Coordinated low-volume traffic from specific "bot" IPs
                    bot_ips = ["10.0.0.50", "10.0.0.51", "10.0.0.52", "10.0.0.53", "10.0.0.54"]
                    for src in bot_ips:
                        if random.random() > 0.5:
                            packets.append(self._create_packet(src, target_ip, "UDP", 128))
                            
                elif scenario_type == "exfiltration":
                    # Large packets from target to external IP
                    external_ip = "185.199.108.153" # Example external IP
                    if random.random() > 0.7:
                        packets.append(self._create_packet(target_ip, external_ip, "TCP", random.randint(1000, 1500)))

                # Push packets to queue
                for pkt in packets:
                    await self.packet_queue.put(pkt)

                # In a real app, we would push these to the websocket manager
                # For now, we'll simulate the delay
                await asyncio.sleep(0.1) 
                
        except asyncio.CancelledError:
            pass

    def _create_packet(self, src: str, dst: str, proto: str, length: int) -> Dict[str, Any]:
        return {
            "timestamp": time.time(),
            "src": src,
            "dst": dst,
            "protocol": 6 if proto == "TCP" else 17, # Simple mapping
            "length": length,
            "simulated": True
        }

    def get_status(self):
        return self.active_simulation

simulation_engine = SimulationEngine()
