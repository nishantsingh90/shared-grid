# Real-Time Shared Grid

A highly interactive, real-time shared grid application (similar to r/place). Users can capture blocks on a shared canvas, and all updates are instantly broadcasted to everyone online.

## Architecture
- **Frontend**: React, Redux Toolkit, Redux-Saga (for WebSocket event channels), and Vite.
- **Backend**: Node.js, Express, and Socket.io.
- **Styling**: Vanilla CSS utilizing CSS Grid, Glassmorphism, and custom animations.

---

## 🚀 Local Setup

### Prerequisites
- Node.js (v18+)
- npm

### 1. Start the Backend Server
```bash
cd server
npm install
npm run dev # or: node src/index.js
```
*The server will start on http://localhost:4000*

### 2. Start the Frontend Client
Open a new terminal window:
```bash
cd client
npm install
npm run dev
```
*The client will start on http://localhost:5173*

---

## ☁️ Deployment Guide (GCP & Firebase)

### 1. Deploy Backend to Google Cloud Run
Google Cloud Run natively supports WebSockets.

1. Ensure you have the `gcloud` CLI installed and authenticated.
2. Inside the `server` directory, create a Dockerfile:
   ```dockerfile
   FROM node:18-alpine
   WORKDIR /app
   COPY package*.json ./
   RUN npm install --production
   COPY . .
   EXPOSE 4000
   CMD ["node", "src/index.js"]
   ```
3. Deploy the service:
   ```bash
   gcloud run deploy shared-grid-backend \
     --source . \
     --platform managed \
     --allow-unauthenticated \
     --port 4000
   ```
4. **CRITICAL STEP (Session Affinity)**: Because Socket.io relies on long-polling before upgrading to websockets, you must enable sticky sessions:
   ```bash
   gcloud run services update shared-grid-backend --session-affinity
   ```

### 2. Deploy Frontend to Firebase Hosting
1. Update your Socket.io connection URL. In `client/.env`, add:
   ```env
   VITE_SOCKET_URL=https://<YOUR_CLOUD_RUN_URL>
   ```
2. Install the Firebase CLI:
   ```bash
   npm install -g firebase-tools
   ```
3. Initialize and deploy:
   ```bash
   cd client
   firebase login
   firebase init hosting
   # Answers: Use 'dist' as public directory, configure as single-page app (Yes)
   
   npm run build
   firebase deploy --only hosting
   ```

---

## ⚖️ Technical Trade-offs (POC Decisions)

To deliver a high-performance, real-time application within a strict 1-day turnaround, the following deliberate architectural trade-offs were made:

1. **In-Memory State vs. Persistent Database**
   - *Trade-off*: State is volatile; if the Node.js server restarts, the grid resets.
   - *Benefit*: Eliminates database I/O latency entirely. A JavaScript `Map` allows for true O(1) read/write operations, ensuring that block captures and websocket broadcasts happen instantaneously.

2. **Single Instance + Session Affinity vs. Redis Pub/Sub**
   - *Trade-off*: Sacrifices horizontal scalability. The app is designed to run on a single Cloud Run instance with Session Affinity enabled.
   - *Benefit*: Avoids the overhead of provisioning and configuring a Redis cluster for Pub/Sub event broadcasting. A single Node.js instance can comfortably handle thousands of concurrent websocket connections, making Redis unnecessary for this POC.

3. **Vanilla CSS vs. Utility Frameworks (e.g., Tailwind)**
   - *Trade-off*: Lacks the rapid layout utilities of Tailwind, requiring more manual CSS writing.
   - *Benefit*: Provided granular control over premium UI micro-interactions. Allowed for clean implementation of custom glassmorphism, exact `cubic-bezier` scale animations, and complex radial gradients without cluttering React components with massive utility class strings.

4. **Lightweight Anti-Spam vs. Robust Authentication**
   - *Trade-off*: No formal auth (JWT/OAuth). A malicious user could bypass the 3-second cooldown by rapidly opening incognito sessions.
   - *Benefit*: Provides immediate, frictionless onboarding. Users can instantly engage with the canvas while still having a baseline level of server-side rate-limiting tied to their `socket.id`.
