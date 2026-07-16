import { Organism } from '../Organism';
import type { IOrganism, WeatherData } from '../../types';

export class Herbivore extends Organism {
  constructor(x: number, y: number) {
    super('herbivore', x, y);
    this.size = 8 + Math.random() * 6;
    this.speed = 30 + Math.random() * 15;
    this.maxAge = 400 + Math.random() * 150;
    this.maxEnergy = 160;
    this.metabolism = 0.10;
    this.reproductionThreshold = 35;
    this.reproductionRate = 0.08;
  }

  specialBehavior(_weather: WeatherData, neighbors: IOrganism[]): void {
    if (!this.alive) return;
    
    let nearestFood: IOrganism | null = null;
    let minDist = Infinity;

    for (const neighbor of neighbors) {
      if (neighbor.speciesId === 'grass' && neighbor.alive) {
        const dx = neighbor.x - this.x;
        const dy = neighbor.y - this.y;
        const dist = dx * dx + dy * dy;
        if (dist < minDist) {
          minDist = dist;
          nearestFood = neighbor;
        }
      }
    }

    if (nearestFood && minDist < 200) {
      const dx = nearestFood.x - this.x;
      const dy = nearestFood.y - this.y;
      const dist = Math.sqrt(minDist);
      if (dist > 5) {
        this.vx += (dx / dist) * 0.05;
        this.vy += (dy / dist) * 0.05;
      }
    }
  }
}