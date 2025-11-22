#!/usr/bin/env python3
"""
NetSentry AI - Distributed Sensor Agent
Captures network traffic and streams it to the central HQ.
"""

import asyncio
import json
import logging
import sys
from datetime import datetime
from scapy.all import sniff, IP, TCP, UDP
import websockets

from config import (
    HQ_URL,
    SENSOR_ID,
    AUTH_TOKEN,
    INTERFACE,
    PACKET_BUFFER_SIZE,
    SEND_INTERVAL,
    LOG_LEVEL
)

# Configure logging
logging.basicConfig(
    level=getattr(logging, LOG_LEVEL),
    format=f'[{SENSOR_ID}] %(asctime)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

class SensorAgent:
    def __init__(self):
        self.packet_queue = asyncio.Queue(maxsize=PACKET_BUFFER_SIZE)
        self.websocket = None
        self.is_running = False
        
    def packet_handler(self, pkt):
        """Callback for Scapy sniff - processes each captured packet."""
        if IP in pkt:
            packet_data = {
                "sensor_id": SENSOR_ID,
                "timestamp": float(pkt.time),
                "src": pkt[IP].src,
                "dst": pkt[IP].dst,
                "length": len(pkt),
                "protocol": 6 if TCP in pkt else 17 if UDP in pkt else 0,
                "summary": pkt.summary()
            }
            
            # Non-blocking queue put
            try:
                self.packet_queue.put_nowait(packet_data)
            except asyncio.QueueFull:
                logger.warning("Packet queue full, dropping packet")
    
    async def connect_to_hq(self):
        """Establish WebSocket connection to HQ."""
        ws_url = f"{HQ_URL}/ws/sensor/{SENSOR_ID}"
        headers = {"Authorization": f"Bearer {AUTH_TOKEN}"} if AUTH_TOKEN else {}
        
        logger.info(f"Connecting to HQ at {ws_url}")
        
        try:
            self.websocket = await websockets.connect(ws_url, extra_headers=headers)
            logger.info("✅ Connected to HQ")
            return True
        except Exception as e:
            logger.error(f"Failed to connect to HQ: {e}")
            return False
    
    async def stream_packets(self):
        """Send captured packets to HQ via WebSocket."""
        while self.is_running:
            try:
                # Wait for packet with timeout
                packet = await asyncio.wait_for(
                    self.packet_queue.get(),
                    timeout=SEND_INTERVAL
                )
                
                if self.websocket:
                    await self.websocket.send(json.dumps(packet))
                    logger.debug(f"Sent packet: {packet['src']} -> {packet['dst']}")
                    
            except asyncio.TimeoutError:
                # No packets in queue, send heartbeat
                if self.websocket:
                    heartbeat = {
                        "sensor_id": SENSOR_ID,
                        "type": "heartbeat",
                        "timestamp": datetime.now().timestamp()
                    }
                    await self.websocket.send(json.dumps(heartbeat))
                    
            except Exception as e:
                logger.error(f"Error streaming packet: {e}")
                await asyncio.sleep(1)
    
    def start_capture(self):
        """Start packet capture in a separate thread."""
        logger.info(f"Starting packet capture on interface: {INTERFACE}")
        
        # Run Scapy sniff in a non-blocking way
        # Note: This runs in the main thread, so we use prn callback
        sniff(
            iface=INTERFACE,
            prn=self.packet_handler,
            store=False,
            stop_filter=lambda _: not self.is_running
        )
    
    async def run(self):
        """Main run loop."""
        self.is_running = True
        
        # Connect to HQ
        if not await self.connect_to_hq():
            logger.error("Cannot start without HQ connection")
            return
        
        # Start packet capture in executor (separate thread)
        loop = asyncio.get_event_loop()
        capture_task = loop.run_in_executor(None, self.start_capture)
        
        # Start streaming task
        stream_task = asyncio.create_task(self.stream_packets())
        
        try:
            logger.info("🚀 Sensor Agent is running. Press Ctrl+C to stop.")
            await asyncio.gather(capture_task, stream_task)
        except KeyboardInterrupt:
            logger.info("Shutting down...")
        finally:
            self.is_running = False
            if self.websocket:
                await self.websocket.close()
            logger.info("Sensor Agent stopped")

def main():
    """Entry point."""
    if not AUTH_TOKEN:
        logger.warning("⚠️  AUTH_TOKEN not set. Connection may be rejected by HQ.")
    
    agent = SensorAgent()
    
    try:
        asyncio.run(agent.run())
    except Exception as e:
        logger.error(f"Fatal error: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main()
