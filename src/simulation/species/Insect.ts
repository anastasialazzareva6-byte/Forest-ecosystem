import { Organism } from '../Organism';
import type { IOrganism, WeatherData } from '../../types';

export class Insect extends Organism {
  constructor(x: number, y: number) {
    super('insect', x, y);
    this.size = 3 + Math.random() * 3;
    this.speed = 22 + Math.random() * 15;
    this.maxAge = 150 + Math.random() * 80;
    this.maxEnergy = 50;
    this.metabolism = 0.10;
    this.reproductionThreshold = 18;
    this.reproductionRate = 0.12;
  }

  specialBehavior(weather: WeatherData, _neighbors: IOrganism[]): void {
    if (weather.temperature < 3) {
      this.speed = 5;
    } else {
      this.speed = 22 + Math.random() * 15;
    }
  }
}