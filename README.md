# NetSentry AI 🛡️

**NetSentry AI** is a futuristic, next-generation network security platform that combines real-time packet analysis, artificial intelligence, and immersive 3D visualization to detect, analyze, and neutralize threats.

Built for the modern SOC analyst, it moves beyond static logs to provide a dynamic, interactive, and intelligent defense interface.

![NetSentry AI Dashboard](https://via.placeholder.com/1200x600?text=NetSentry+AI+Dashboard)

## 🚀 Key Features

### 🧠 AI-Powered Analysis
- **The Oracle**: Context-aware AI analyst you can chat with in real-time.
- **Threat Intelligence**: Integrated VirusTotal & AbuseIPDB scoring.
- **Generative Simulation**: "War Games" engine to simulate DDoS, Botnet, and Exfiltration attacks.

### 🌐 Immersive Visualization
- **3D Network Topology**: Interactive force-directed graph of your network traffic.
- **Neural Hand Interface**: Control the 3D map using hand gestures via webcam (Minority Report style).
- **Global Threat Map**: Real-time visualization of threat origins.

### 🛡️ Automated Defense
- **Playbook Engine**: Rule-based automation to block high-risk IPs.
- **Firewall Integration**: Direct blocking capabilities.
- **Real-time Alerts**: Instant notifications for critical anomalies.

### 💻 Modern UX
- **Voice Commands**: Hands-free control of the dashboard.
- **Dynamic Themes**: Switch between "Dark Matter", "Neon Nights", and "Solarized".
- **Professional Reporting**: Export executive PDF summaries.

## 🛠️ Tech Stack

- **Frontend**: Next.js 14, TypeScript, TailwindCSS, Framer Motion, Three.js (React Force Graph), MediaPipe
- **Backend**: FastAPI (Python), AsyncIO, Scapy, Pandas, NetworkX, ReportLab
- **Database/Cache**: Redis, PostgreSQL (optional for history)
- **AI/ML**: OpenAI/Local LLM Integration, Scikit-learn

## 📦 Installation

### Prerequisites
- Python 3.9+
- Node.js 18+
- Redis (for caching and task queues)
- `libpcap` (for packet capture)

### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/net_sentry_ai.git
cd net_sentry_ai
```

### 2. Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

**Configuration**: Create a `.env` file in `backend/`:
```env
SECRET_KEY=your_secret_key
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
VIRUSTOTAL_API_KEY=your_vt_key
ABUSEIPDB_API_KEY=your_abuse_key
REDIS_URL=redis://localhost:6379
```

**Run the Server**:
```bash
# Needs sudo for packet capture permissions
sudo ./venv/bin/python main.py
```

### 3. Frontend Setup
```bash
cd frontend
npm install
```

**Run the Client**:
```bash
npm run dev
```

## 🐳 Production Deployment

### Using Docker Compose

1. **Create Environment File**:
```bash
cp .env.example .env
# Edit .env with your actual API keys and secrets
```

2. **Deploy**:
```bash
chmod +x deploy.sh
./deploy.sh
```

The application will be available at `http://localhost` with:
- Nginx reverse proxy with rate limiting and security headers
- Optimized production builds
- Persistent data volumes
- Auto-restart policies

### Manual Docker Commands
```bash
docker-compose -f docker-compose.prod.yml up -d
docker-compose -f docker-compose.prod.yml logs -f
docker-compose -f docker-compose.prod.yml down
```

## 🎮 Usage

1.  **Dashboard**: Open `http://localhost:3000`.
2.  **Login**: Use default credentials (admin/admin) or register.
3.  **Live Monitor**: Click "Start Monitoring" to see real-time traffic.
4.  **3D Map**: Scroll down to the 3D Topology. Use your mouse or enable the **Neural Hand** interface to control it with gestures.
5.  **War Games**: Use the simulation panel to test your defenses against synthetic attacks.
6.  **Ask The Oracle**: Open the chat widget to ask questions like "Are there any high risk IPs?".

## 🤝 Contributing

Contributions are welcome! Please read `CONTRIBUTING.md` for details on our code of conduct and the process for submitting pull requests.

## 📄 License

This project is licensed under the MIT License - see the `LICENSE` file for details.
