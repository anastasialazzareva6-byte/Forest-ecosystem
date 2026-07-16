import { Organism } from '../Organism';
import type { IOrganism, WeatherData } from '../../types';

export class Predator extends Organism {
  constructor(x: number, y: number) {
    super('predator', x, y);
    this.size = 10 + Math.random() * 8;
    this.speed = 35 + Math.random() * 15;
    this.maxAge = 450 + Math.random() * 150;
    this.maxEnergy = 200;
    this.metabolism = 0.13;
    this.reproductionThreshold = 50;
    this.reproductionRate = 0.035;
    this.dietEnergy = 50;
  }

  specialBehavior(_weather: WeatherData, neighbors: IOrganism[]): void {
    if (!this.alive) return;
    
    let nearestPrey: IOrganism | null = null;
    let minDist = Infinity;

    for (const neighbor of neighbors) {
      if (neighbor.alive && (neighbor.speciesId === 'herbivore' || neighbor.speciesId === 'insect')) {
        const dx = neighbor.x - this.x;
        const dy = neighbor.y - this.y;
        const dist = dx * dx + dy * dy;
        if (dist < minDist) {
          minDist = dist;
          nearestPrey = neighbor;
        }
      }
    }

    if (nearestPrey && minDist < 250) {
      const dx = nearestPrey.x - this.x;
      const dy = nearestPrey.y - this.y;
      const dist = Math.sqrt(minDist);
      if (dist > 5) {
        this.vx += (dx / dist) * 0.06;
        this.vy += (dy / dist) * 0.06;
      }
    }
  }
}