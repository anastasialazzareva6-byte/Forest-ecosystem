import { Organism } from '../Organism';
import type { IOrganism, WeatherData } from '../../types';

export class Tree extends Organism {
  constructor(x: number, y: number) {
    super('tree', x, y);
    this.size = 20 + Math.random() * 15;
    this.speed = 0;
  }

  specialBehavior(weather: WeatherData, _neighbors: IOrganism[]): void {
    if (this.alive && weather.sunlight > 10) {
      const photoFactor = (weather.sunlight / 100) * 0.3;
      this.energy += photoFactor;
      this.energy = Math.min(this.maxEnergy, this.energy);
    }
  }
}