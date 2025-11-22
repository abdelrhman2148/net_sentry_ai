# Running E2E Tests

NetSentry AI uses Cypress for end-to-end testing to ensure critical user flows work correctly.

## Prerequisites

1. Make sure both backend and frontend are running:
   ```bash
   # Terminal 1 - Backend
   cd backend
   sudo ./venv/bin/python main.py
   
   # Terminal 2 - Frontend
   cd frontend
   npm run dev
   ```

2. The application should be accessible at `http://localhost:3000`

## Running Tests

### Interactive Mode (Cypress UI)
```bash
cd frontend
npm run cypress:open
```

This opens the Cypress Test Runner where you can:
- Select and run individual tests
- See tests execute in real-time
- Debug failures with time-travel

### Headless Mode (CI/CD)
```bash
cd frontend
npm run test:e2e
```

This runs all tests in headless mode and generates:
- Video recordings in `cypress/videos/`
- Screenshots of failures in `cypress/screenshots/`

### Headed Mode (See Browser)
```bash
cd frontend
npm run test:e2e:headed
```

## Test Suites

### 1. Authentication (`auth.cy.ts`)
- Login with valid credentials
- Login with invalid credentials
- Logout functionality

### 2. Live Monitoring (`live-monitoring.cy.ts`)
- Start/stop live packet capture
- Display packet statistics
- Render 3D network topology

### 3. War Games Simulation (`simulation.cy.ts`)
- Start DDoS simulation
- Start Botnet simulation
- Start Exfiltration simulation
- Stop simulations

### 4. AI Chat - The Oracle (`ai-chat.cy.ts`)
- Open chat widget
- Send messages to The Oracle
- Receive AI responses
- Close chat widget

## CI/CD Integration

Tests are automatically run in GitHub Actions on every push/PR. See `.github/workflows/ci.yml`.
