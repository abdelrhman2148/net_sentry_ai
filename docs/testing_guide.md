# Phase 6 Features - Testing Guide

## Backend Tests

### Running Tests
```bash
cd backend
source venv/bin/activate
pytest tests/test_backend.py -v
```

### Coverage
```bash
pytest --cov=. tests/
```

### Test Modules

#### 1. Packet Analyzer Tests
- Initialization
- Empty PCAP handling
- Feature extraction

#### 2. ML Engine Tests
- Model initialization
- Training with empty/valid data
- Anomaly prediction

#### 3. Firewall Tests
- IP blocking
- IP unblocking
- Listing blocked IPs

#### 4. Authentication Tests
- Password hashing/verification
- JWT token creation
- Token validation

#### 5. Integration Tests
- Full analysis workflow
- Multi-module interactions

---

## Frontend Tests

### Running Tests
```bash
cd frontend
npm test
```

### Test Coverage
```bash
npm test -- --coverage
```

### Component Tests

#### 1. VoiceCommand
- Renders correctly
- Microphone access request
- Audio upload flow

#### 2. ThemeSwitcher
- Renders button
- Opens theme panel
- Displays all themes
- Theme selection

#### 3. ThemeProvider
- Context provision
- localStorage persistence
- CSS variable updates

---

## Manual Testing Checklist

### Theme Engine
- [ ] Switch to Dark Matter theme
- [ ] Switch to Neon Nights theme
- [ ] Switch to Solarized Dark theme
- [ ] Verify theme persists after page reload
- [ ] Check all UI elements adapt to theme colors

### Voice Commands
- [ ] Click microphone button
- [ ] Grant microphone access
- [ ] Speak test command
- [ ] Verify transcription appears
- [ ] Test with Google API (if configured)
- [ ] Test mock fallback

###3D Network Topology
- [ ] Upload PCAP file
- [ ] Verify graph renders
- [ ] Drag to rotate view
- [ ] Scroll to zoom
- [ ] Click nodes to inspect
- [ ] Check particle animations

### System Monitor
- [ ] Verify real-time updates (3s interval)
- [ ] Check metric accuracy
- [ ] Validate progress bar animations
- [ ] Test theme color adaptation

### WebAuthn/MFA
- [ ] Register WebAuthn credential
- [ ] Receive challenge
- [ ] Complete authentication
- [ ] Verify stored credential

---

## End-to-End Test Scenarios

### Scenario 1: Complete Analysis Flow
1. Log in
2. Upload PCAP file
3. View statistics
4. Check 3D topology
5. Inspect packets
6. Generate report
7. Save to history

### Scenario 2: Live Monitoring
1. Start live capture
2. Monitor real-time packets
3. View system metrics
4. Filter threats
5. Block suspicious IPs

### Scenario 3: Voice-Controlled Analysis
1. Click voice button
2. Say "show analysis history"
3. Navigate to history view
4. Say "show live dashboard"
5. Switch to live mode

---

## Performance Testing

### Load Tests
- Upload large PCAP files (>100MB)
- Process 10k+ packets
- Monitor memory usage
- Check response times

### Browser Compatibility
- Chrome/Edge (WebGL, WebAuthn)
- Firefox (3D rendering)
- Safari (microphone access)

---

## Security Testing

### Authentication
- Invalid credentials
- Expired tokens
- SQL injection attempts
- XSS protection

### WebAuthn
- Challenge replay attacks
- Invalid signatures
- Credential validation

### API Endpoints
- Rate limiting
- Input validation
- Authorization checks

---

## Regression Testing

Run full test suite before each release:

```bash
# Backend
cd backend
pytest tests/ -v --cov=.

# Frontend
cd frontend
npm test -- --coverage
npm run build  # Verify production build
```
