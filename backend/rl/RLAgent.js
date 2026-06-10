import fs from 'fs';

export class RLAgent {
  constructor(carId) {
    this.carId = carId;
    this.qTable = {};
    this.explorationRate = 1.0;
    this.explorationDecay = 0.995;
    this.learningRate = 0.1;
    this.discountFactor = 0.9;

    this.actions = [
      'push', 'balanced', 'conserve',
      'pit_Soft', 'pit_Medium', 'pit_Hard'
    ];
  }

  getStateString(car, raceState) {
    const wearBucket = Math.floor(car.tireWear / 20) * 20; // 0, 20, 40, 60, 80, 100
    const lapsRemaining = raceState.totalLaps - raceState.currentLap;
    const lapBucket = Math.floor(lapsRemaining / 5) * 5; 
    return `${wearBucket}_${car.position}_${lapBucket}_${car.tireCompound}`;
  }

  getQValue(state, action) {
    if (!this.qTable[state]) {
      this.qTable[state] = {};
    }
    if (this.qTable[state][action] === undefined) {
      this.qTable[state][action] = 0; // Initialize with 0
    }
    return this.qTable[state][action];
  }

  chooseAction(state) {
    // Epsilon-greedy strategy
    if (Math.random() < this.explorationRate) {
      // Explore
      const idx = Math.floor(Math.random() * this.actions.length);
      return this.actions[idx];
    } else {
      // Exploit
      let bestAction = this.actions[0];
      let maxQ = this.getQValue(state, bestAction);
      
      for (const action of this.actions) {
        const q = this.getQValue(state, action);
        if (q > maxQ) {
          maxQ = q;
          bestAction = action;
        }
      }
      return bestAction;
    }
  }

  learn(state, action, reward, nextState) {
    const currentQ = this.getQValue(state, action);
    
    // Find max Q for next state
    let maxNextQ = -Infinity;
    for (const a of this.actions) {
      const q = this.getQValue(nextState, a);
      if (q > maxNextQ) {
        maxNextQ = q;
      }
    }

    // Q-Learning Formula
    const newQ = currentQ + this.learningRate * (reward + this.discountFactor * maxNextQ - currentQ);
    this.qTable[state][action] = newQ;
  }

  decayExploration() {
    if (this.explorationRate > 0.01) {
      this.explorationRate *= this.explorationDecay;
    }
  }

  saveModel(path) {
    fs.writeFileSync(path, JSON.stringify(this.qTable));
  }

  loadModel(path) {
    if (fs.existsSync(path)) {
      this.qTable = JSON.parse(fs.readFileSync(path));
      this.explorationRate = 0.05; // Less exploration if model loaded
    }
  }
}
