import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { RaceState } from './simulation/RaceState.js';
import { AgentOrchestrator } from './agents/AgentOrchestrator.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

let raceState = new RaceState();
let simInterval = null;
const aiAgent = new AgentOrchestrator();

app.get('/api/state', (req, res) => {
  res.json(raceState);
});

app.get('/api/agent/:carId', async (req, res) => {
  const car = raceState.cars.find(c => c.id === req.params.carId);
  if (car) {
    const analysis = await aiAgent.analyzeState(raceState, car);
    res.json(analysis);
  } else {
    res.status(404).json({ error: 'Car not found' });
  }
});

app.post('/api/start', (req, res) => {

  if (raceState.status === 'stopped' || raceState.status === 'paused') {
    raceState.status = 'running';
    if (!simInterval) {
      // Run the tick every 100ms
      simInterval = setInterval(() => {
        raceState.tick();
        if (raceState.status === 'finished') {
          clearInterval(simInterval);
          simInterval = null;
        }
      }, 100);
    }
  }
  res.json({ message: 'Race started', state: raceState });
});

app.post('/api/pause', (req, res) => {
  raceState.status = 'paused';
  if (simInterval) {
    clearInterval(simInterval);
    simInterval = null;
  }
  res.json({ message: 'Race paused', state: raceState });
});

app.post('/api/reset', (req, res) => {
  if (simInterval) {
    clearInterval(simInterval);
    simInterval = null;
  }
  raceState = new RaceState();
  res.json({ message: 'Race reset', state: raceState });
});

// RL Action Endpoint
app.post('/api/action', (req, res) => {
  const { carId, action } = req.body;
  const car = raceState.cars.find(c => c.id === carId);
  if (car) {
    if (action.startsWith('pit_')) {
      const compound = action.split('_')[1]; // pit_Hard
      car.pit(compound);
    } else if (['push', 'balanced', 'conserve'].includes(action)) {
      car.strategyState = action;
    }
    res.json({ success: true, car });
  } else {
    res.status(404).json({ error: 'Car not found' });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
