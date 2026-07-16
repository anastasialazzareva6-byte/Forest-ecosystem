import type{ SpeciesType, WeatherData, IOrganism } from '../types';
import { SPECIES_CONFIG } from '../data/speciesConfig';

export abstract class Organism implements IOrganism {
  id: string;
  speciesId: SpeciesType;
  x: number;
  y: number;
  energy: number;
  maxEnergy: number;
  age: number;
  maxAge: number;
  alive: boolean;
  vx: number;
  vy: number;
  size: number;
  color: string;
  speed: number;
  diet: SpeciesType[];
  dietEnergy: number;
  metabolism: number;
  reproductionThreshold: number;
  reproductionRate: number;
  reproductionCooldown: number = 0;

  constructor(speciesId: SpeciesType, x: number, y: number) {
    const config = SPECIES_CONFIG[speciesId];
    this.id = crypto.randomUUID();
    this.speciesId = speciesId;
    this.x = x;
    this.y = y;
    this.energy = config.maxEnergy * 0.7;
    this.maxEnergy = config.maxEnergy;
    this.age = 0;
    this.maxAge = config.maxAge;
    this.alive = true;
    this.vx = (Math.random() - 0.5) * config.speed * 0.3;
    this.vy = (Math.random() - 0.5) * config.speed * 0.3;
    this.size = config.size;
    this.color = config.color;
    this.speed = config.speed;
    this.diet = config.diet;
    this.dietEnergy = config.dietEnergy;
    this.metabolism = config.metabolism;
    this.reproductionThreshold = config.reproductionThreshold;
    this.reproductionRate = config.reproductionRate;
  }

  tick(
    metabolismFactor: number,
    photoFactor: number,
    bounds: { width: number; height: number },
    wind: number
  ): void {
    this.age += 1;
    
    this.energy -= this.metabolism * metabolismFactor;
    
    if (this.speciesId === 'tree' || this.speciesId === 'grass') {
      this.energy += photoFactor;
    }
    
    if (this.reproductionCooldown > 0) this.reproductionCooldown -= 1;
    
    this.move(bounds, wind);
    
    this.energy = Math.max(0, Math.min(this.maxEnergy, this.energy));
  }

  move(bounds: { width: number; height: number }, wind: number): void {
    if (this.speed === 0) return;

    this.vx += (Math.random() - 0.5) * 0.3;
    this.vy += (Math.random() - 0.5) * 0.3;
    
    const driftFactor = (this.speciesId === 'tree' || this.speciesId === 'grass') ? 0.5 : 0.1;
    this.vx += (wind * 0.001) * driftFactor;
    
    const maxSpeed = this.speed / 60;
    const currentSpeed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
    if (currentSpeed > maxSpeed && currentSpeed > 0) {
      this.vx = (this.vx / currentSpeed) * maxSpeed;
      this.vy = (this.vy / currentSpeed) * maxSpeed;
    }
    
    this.x += this.vx;
    this.y += this.vy;
    
    const margin = this.size;
    if (this.x < margin) {
      this.x = margin;
      this.vx = Math.abs(this.vx) * 0.5;
    } else if (this.x > bounds.width - margin) {
      this.x = bounds.width - margin;
      this.vx = -Math.abs(this.vx) * 0.5;
    }
    
    if (this.y < margin) {
      this.y = margin;
      this.vy = Math.abs(this.vy) * 0.5;
    } else if (this.y > bounds.height - margin) {
      this.y = bounds.height - margin;
      this.vy = -Math.abs(this.vy) * 0.5;
    }
  }

  canReproduce(): boolean {
    return (
      this.alive &&
      this.energy >= this.reproductionThreshold &&
      this.reproductionCooldown <= 0
    );
  }

  getEnergyLevel(): number {
    return this.energy / this.maxEnergy;
  }

  abstract specialBehavior(weather: WeatherData, neighbors: IOrganism[]): void;
}