import { Organism } from '../Organism';
import type { IOrganism, WeatherData } from '../../types';

export class Scavenger extends Organism {
  constructor(x: number, y: number) {
    super('scavenger', x, y);
    this.size = 5 + Math.random() * 4;
    this.speed = 18 + Math.random() * 12;
    this.maxAge = 250 + Math.random() * 100;
    this.maxEnergy = 80;
    this.metabolism = 0.06;
    this.reproductionThreshold = 22;
    this.reproductionRate = 0.07;
  }

  specialBehavior(_weather: WeatherData, neighbors: IOrganism[]): void {
    if (!this.alive) return;
    
    let nearestCarrion: IOrganism | null = null;
    let minDist = Infinity;

    for (const neighbor of neighbors) {
      if (!neighbor.alive) {
        const dx = neighbor.x - this.x;
        const dy = neighbor.y - this.y;
        const dist = dx * dx + dy * dy;
        if (dist < minDist) {
          minDist = dist;
          nearestCarrion = neighbor;
        }
      }
    }

    if (nearestCarrion && minDist < 150) {
      const dx = nearestCarrion.x - this.x;
      const dy = nearestCarrion.y - this.y;
      const dist = Math.sqrt(minDist);
      if (dist > 5) {
        this.vx += (dx / dist) * 0.06;
        this.vy += (dy / dist) * 0.06;
      }
    }
  }
}