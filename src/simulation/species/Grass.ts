import { Organism } from '../Organism';
import type { IOrganism, WeatherData } from '../../types';

export class Grass extends Organism {
  constructor(x: number, y: number) {
    super('grass', x, y);
    this.size = 3 + Math.random() * 4;
    this.speed = 0;
    this.maxAge = 150 + Math.random() * 80;
    this.maxEnergy = 60;
    this.reproductionThreshold = 20;
  }

  specialBehavior(weather: WeatherData, neighbors: IOrganism[]): void {
    if (!this.alive) return;
    
    // Фотосинтез — трава получает энергию от солнца
    if (weather.sunlight > 10 && weather.temperature > 0) {
      const lightFactor = weather.sunlight / 100;
      const tempFactor = Math.max(0, (weather.temperature + 5) / 30);
      const growthRate = 0.2 * lightFactor * (0.3 + 0.7 * tempFactor);
      this.energy += growthRate;
      this.energy = Math.min(this.maxEnergy, this.energy);
    }
  }
}