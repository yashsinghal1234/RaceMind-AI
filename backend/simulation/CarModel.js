export class CarModel {
  constructor(id, driverName, team, startingPosition) {
    this.id = id;
    this.driverName = driverName;
    this.team = team;
    this.position = startingPosition; // 1 to 20
    this.lapsCompleted = 0;
    
    // Telemetry data
    this.speed = 0;
    this.trackPosition = 0; // percentage of lap completed (0 to 100)
    
    // Car State
    this.tireCompound = 'Medium'; // Soft, Medium, Hard
    this.tireAgeLaps = 0;
    this.tireWear = 0; // 0 to 100%
    this.fuelLevel = 100; // 0 to 100%
    
    // Strategy
    this.strategyState = 'push'; // push, balanced, conserve
    this.pitStops = 0;
    this.isPitting = false;
  }

  update(weather, trackTemp) {
    if (this.isPitting) {
      this.tireAgeLaps = 0;
      this.tireWear = 0;
      this.pitStops++;
      this.isPitting = false; // Simple instantaneous pit for now
      return;
    }

    // Update Wear
    let wearRate = 0.5;
    if (this.tireCompound === 'Soft') wearRate = 1.2;
    if (this.tireCompound === 'Hard') wearRate = 0.3;
    if (this.strategyState === 'push') wearRate *= 1.5;
    if (this.strategyState === 'conserve') wearRate *= 0.7;

    this.tireWear = Math.min(100, this.tireWear + wearRate);
    this.tireAgeLaps += 0.05; // increment per tick

    // Calculate Speed
    let baseSpeed = 200; // km/h
    let penalty = (this.tireWear / 100) * 30; // up to 30km/h slower
    if (this.strategyState === 'push') baseSpeed += 15;
    if (this.strategyState === 'conserve') baseSpeed -= 15;

    this.speed = Math.max(0, baseSpeed - penalty);

    // Update Track Position
    this.trackPosition += (this.speed / 1000); // arbitrary scale
    if (this.trackPosition >= 100) {
      this.trackPosition -= 100;
      this.lapsCompleted++;
    }
  }

  pit(newCompound) {
    this.isPitting = true;
    this.tireCompound = newCompound;
  }
}
