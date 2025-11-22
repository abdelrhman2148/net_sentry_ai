import os
from dotenv import load_dotenv

load_dotenv()

# HQ Configuration
HQ_URL = os.getenv("HQ_URL", "ws://localhost:8000")
SENSOR_ID = os.getenv("SENSOR_ID", "sensor-001")
AUTH_TOKEN = os.getenv("AUTH_TOKEN", "")

# Capture Configuration
INTERFACE = os.getenv("INTERFACE", "en0")  # Network interface to capture from
PACKET_BUFFER_SIZE = int(os.getenv("PACKET_BUFFER_SIZE", "100"))
SEND_INTERVAL = float(os.getenv("SEND_INTERVAL", "0.5"))  # seconds

# Logging
LOG_LEVEL = os.getenv("LOG_LEVEL", "INFO")
