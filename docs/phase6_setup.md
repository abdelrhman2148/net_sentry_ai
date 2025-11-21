# Phase 6 Setup Guide

## Backend Setup

### 1. Install Dependencies
```bash
cd backend
source venv/bin/activate
pip install -r requirements.txt
```

### 2. Configure Google Cloud Speech-to-Text (Optional)

To enable real voice transcription:

1. Create a Google Cloud project at [console.cloud.google.com](https://console.cloud.google.com)
2. Enable the **Cloud Speech-to-Text API**
3. Create a service account and download the JSON key
4. Set the environment variable:
```bash
export GOOGLE_APPLICATION_CREDENTIALS="/path/to/your/service-account-key.json"
```

Or add to `.env`:
```
GOOGLE_APPLICATION_CREDENTIALS=/path/to/your/service-account-key.json
```

**Note:** Without this configuration, the voice endpoint will return mock transcriptions.

### 3. Install Redis (for Celery)

```bash
# macOS
brew install redis
brew services start redis

# Ubuntu/Debian
sudo apt-get install redis-server
sudo systemctl start redis
```

### 4. Start the Backend
```bash
sudo ./venv/bin/python main.py
```

### 5. Start Celery Worker (Optional)
```bash
celery -A celery_worker.celery_app worker --loglevel=info
```

---

## Frontend Setup

### 1. Install Dependencies
```bash
cd frontend
npm install
```

**New packages installed:**
- `react-force-graph-3d` - 3D network topology visualization
- `three` - 3D graphics library
- `@types/three` - TypeScript definitions

### 2. Start Development Server
```bash
npm run dev
```

---

## Testing New Features

### Voice Commands

1. Click the **microphone button** (bottom-right corner)
2. Allow microphone access
3. Speak a command
4. Click again to stop recording
5. View transcription in the popup

**Browser requirements:** Chrome, Edge, or Safari (HTTPS or localhost)

### 3D Network Topology

1. Upload a PCAP file
2. Scroll to **3D Network Topology** section
3. Interact with the graph:
   - **Drag** to rotate
   - **Scroll** to zoom
   - **Click** nodes to inspect (console log)

### Topology API

Test the endpoint directly:
```bash
curl http://localhost:8000/api/topology/{file_id}
```

---

## Architecture Overview

### Backend Modules
- **`celery_worker.py`** - Async task queue for heavy analysis
- **`topology.py`** - Network graph generation with NetworkX
- **`voice.py`** - Speech-to-text integration

### Frontend Components
- **`VoiceCommand.tsx`** - Microphone recording + upload
- **`NetworkTopology.tsx`** - 3D force-directed graph

---

## Next Steps

- [ ] Configure Redis and start Celery worker
- [ ] Enable Google Cloud Speech-to-Text for production
- [ ] Implement WebAuthn for MFA
- [ ] Add dynamic theme switcher
- [ ] Create comprehensive test suite
