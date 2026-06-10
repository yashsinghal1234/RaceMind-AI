# RaceMind AI 🏎️🤖

**RaceMind AI** is a Multi-Agent Reinforcement Learning Motorsport Strategy Simulator. This prototype serves as a virtual race engineer, designed to analyze telemetry, predict tire degradation, generate optimal pit strategies using Q-Learning, and visualize the race via a 2D Pixel-Art Digital Twin.

It was created with a focus on the **IBM AI Builders Challenge**, showcasing the potential of integrating Multi-Agent systems (mimicking IBM Granite and Langflow orchestration) into high-speed motorsport decision-making.

---

## 🌟 Features

- **Pixel-Art Digital Twin**: A nostalgic 8-bit retro aesthetic that visualizes F1 cars dynamically moving around a track in real-time.
- **Custom Reinforcement Learning Engine**: A Node.js-based Q-Learning agent that continuously evaluates race states (tire wear, pace, position) to recommend the best strategy (Push, Conserve, Pit).
- **Multi-Agent Orchestration**: A stubbed backend architecture simulating specialized AI agents (Telemetry Analyst, Tire Strategy Agent, Weather Intelligence Agent) all overseen by a Chief Race Engineer powered by IBM Granite.
- **Real-Time Telemetry Dashboard**: Live UI tracking tire degradation, pit stops, and track position.

## 🛠️ Tech Stack

- **Frontend**: React (Vite), Tailwind CSS (v4) with Custom Pixel Art theming, HTML5 Canvas.
- **Backend**: Node.js, Express.js.
- **AI / RL**: Custom JavaScript Q-Learning implementation, extensible to IBM Granite via APIs.

---

## 🚀 Getting Started

The project is structured as a monorepo containing a `frontend` and a `backend`.

### 1. Start the Backend Simulation Server
```bash
cd backend
npm install
npm run dev
```
The backend server runs on `http://localhost:3001` and handles the race loop, state management, and RL agent endpoints.

### 2. Start the Frontend Digital Twin
In a new terminal:
```bash
cd frontend
npm install
npm run dev
```
The frontend runs on `http://localhost:5173`. Open this URL in your browser.

---

## 🎮 How to Use the Simulator
1. Select a track from the dropdown.
2. Click **START** to begin the simulation. Watch the pixel-art F1 cars race around the digital twin canvas.
3. Observe the **Telemetry Data** updating as cars wear their tires and complete laps.
4. Use the **Chief Race Engineer** chat on the right to simulate asking IBM Granite for strategic advice based on real-time track conditions.

---

*This project is a proof-of-concept prototype built for motorsport AI strategy exploration.*
