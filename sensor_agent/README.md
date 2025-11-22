# NetSentry AI - Distributed Sensor Agent

A lightweight packet capture agent that streams network traffic to the central NetSentry HQ.

## Features
- 🔍 Real-time packet capture using Scapy
- 📡 WebSocket streaming to central HQ
- 🔐 Token-based authentication
- 💓 Automatic heartbeat for connection monitoring
- ⚡ Asynchronous packet processing

## Installation

1. **Create virtual environment:**
   ```bash
   cd sensor_agent
   python3 -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

2. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

3. **Configure environment:**
   ```bash
   cp .env.example .env
   # Edit .env with your HQ URL and credentials
   ```

## Configuration

Edit `.env` file:

```env
HQ_URL=ws://your-hq-server:8000
SENSOR_ID=sensor-001
AUTH_TOKEN=your_auth_token_here
INTERFACE=en0  # Your network interface
```

## Usage

**Run the sensor agent (requires sudo for packet capture):**
```bash
sudo ../venv/bin/python main.py
```

The agent will:
1. Connect to HQ via WebSocket
2. Start capturing packets on the specified interface
3. Stream packets to HQ in real-time
4. Send heartbeats every 0.5 seconds when idle

## Deployment

### Remote Server
```bash
# Copy sensor_agent directory to remote server
scp -r sensor_agent user@remote-server:/opt/netsentry/

# SSH into server
ssh user@remote-server

# Run as systemd service (recommended)
sudo cp netsentry-sensor.service /etc/systemd/system/
sudo systemctl enable netsentry-sensor
sudo systemctl start netsentry-sensor
```

### Docker
```bash
docker build -t netsentry-sensor .
docker run --network=host --cap-add=NET_ADMIN netsentry-sensor
```

## Monitoring

Check sensor status from HQ:
```bash
curl -H "Authorization: Bearer YOUR_TOKEN" http://hq-server:8000/sensors/status
```

## Troubleshooting

**Permission denied:**
- Run with `sudo` or grant CAP_NET_RAW capability

**Connection refused:**
- Verify HQ_URL is correct
- Check firewall rules
- Ensure HQ server is running

**No packets captured:**
- Verify INTERFACE name: `ip link show` or `ifconfig`
- Check interface is up and has traffic
