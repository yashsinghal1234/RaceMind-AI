import { CarModel } from './CarModel.js';

export class RaceState {
  constructor() {
    this.status = 'stopped';
    this.currentLap = 0;
    this.totalLaps = 50;
    this.weather = 'Sunny';
    this.trackTemp = 35;
    this.cars = [];
    this.initCars();
  }

  initCars() {
    const drivers = [
      { id: 'VER', name: 'Max Verstappen', team: 'Red Bull' },
      { id: 'HAM', name: 'Lewis Hamilton', team: 'Mercedes' },
      { id: 'LEC', name: 'Charles Leclerc', team: 'Ferrari' },
      { id: 'NOR', name: 'Lando Norris', team: 'McLaren' },
      { id: 'ALO', name: 'Fernando Alonso', team: 'Aston Martin' }
    ];

    this.cars = drivers.map((d, index) => 
      new CarModel(d.id, d.name, d.team, index + 1)
    );
  }

  tick() {
    if (this.status !== 'running') return;

    let maxLaps = 0;
    this.cars.forEach(car => {
      car.update(this.weather, this.trackTemp);
      if (car.lapsCompleted > maxLaps) {
        maxLaps = car.lapsCompleted;
      }
    });

    this.currentLap = maxLaps + 1;

    // Update positions based on laps and track position
    this.cars.sort((a, b) => {
      if (a.lapsCompleted === b.lapsCompleted) {
        return b.trackPosition - a.trackPosition;
      }
      return b.lapsCompleted - a.lapsCompleted;
    });

    this.cars.forEach((car, idx) => {
      car.position = idx + 1;
    });

    if (this.currentLap > this.totalLaps) {
      this.status = 'finished';
    }
  }
}
