import type{ IOrganism, SpeciesType, EcosystemStats, EcosystemEvent, WeatherData, EventType } from '../types';
import { SPECIES_CONFIG } from '../data/speciesConfig';
import { WeatherSystem } from './Weather';
import { EventLogger } from './EventLogger';
import { PopulationTracker } from './PopulationTracker';
import { Tree } from './species/Tree';
import { Grass } from './species/Grass';
import { Insect } from './species/Insect';
import { Herbivore } from './species/Herbivore';
import { Predator } from './species/Predator';
import { Scavenger } from './species/Scavenger';
import { SpatialGrid } from '../utils/SpatialGrid';

export class Forest {
  organisms: IOrganism[] = [];
  width: number;
  height: number;
  weather: WeatherSystem;
  tracker: PopulationTracker;
  logger: EventLogger;
  tick: number = 0;
  isRunning: boolean = false;
  autoSeason: boolean = true;
  private lastLogTick: number = 0;
  private birthCount: number = 0;
  private deathCount: number = 0;
  private predationCount: number = 0;
  private collapsed: boolean = false;

  constructor(width: number, height: number) {
    this.width = width;
    this.height = height;
    this.weather = new WeatherSystem();
    this.tracker = new PopulationTracker();
    this.logger = EventLogger.getInstance();
  }

  initialize(): void {
    this.organisms = [];
    this.tick = 0;
    this.birthCount = 0;
    this.deathCount = 0;
    this.predationCount = 0;
    this.collapsed = false;
    
    for (const [speciesId, config] of Object.entries(SPECIES_CONFIG)) {
      for (let i = 0; i < config.initialPopulation; i++) {
        const organism = this.createOrganism(speciesId as SpeciesType);
        if (organism) {
          organism.x = 50 + Math.random() * (this.width - 100);
          organism.y = 50 + Math.random() * (this.height - 100);
          organism.energy = organism.maxEnergy * (0.7 + Math.random() * 0.3);
          this.organisms.push(organism);
        }
      }
    }

    this.logger.addEvent({
      type: 'start',
      message: '🌲 Симуляция леса запущена',
      tick: this.tick,
    });
  }

  createOrganism(speciesId: SpeciesType, x?: number, y?: number): IOrganism | null {
    const posX = x ?? 50 + Math.random() * (this.width - 100);
    const posY = y ?? 50 + Math.random() * (this.height - 100);

    switch (speciesId) {
      case 'tree': return new Tree(posX, posY);
      case 'grass': return new Grass(posX, posY);
      case 'insect': return new Insect(posX, posY);
      case 'herbivore': return new Herbivore(posX, posY);
      case 'predator': return new Predator(posX, posY);
      case 'scavenger': return new Scavenger(posX, posY);
      default: return null;
    }
  }

  addOrganisms(speciesId: SpeciesType, count: number): void {
    for (let i = 0; i < count; i++) {
      const organism = this.createOrganism(speciesId);
      if (organism) {
        organism.energy = organism.maxEnergy * 0.8;
        this.organisms.push(organism);
      }
    }

    const config = SPECIES_CONFIG[speciesId];
    this.logger.addEvent({
      type: 'invasion',
      message: `🌿 Добавлено ${count} ${config.nameRu}`,
      species: speciesId,
      tick: this.tick,
    });
  }

  tickSimulation(): void {
    if (!this.isRunning) return;

    this.tick++;
    this.weather.update(this.tick, this.autoSeason);

    const metabolismFactor = this.weather.getMetabolismFactor();
    const photoFactor = this.weather.getPhotosynthesisFactor();
    const wind = this.weather.data.wind;
    const bounds = { width: this.width, height: this.height };

    const grid = new SpatialGrid<IOrganism>(48);
    for (const o of this.organisms) {
      if (o.alive) grid.insert(o);
    }

    // Движение и жизнедеятельность
    for (const o of this.organisms) {
      if (!o.alive) continue;
      this.steer(o, grid);
      o.tick(metabolismFactor, photoFactor, bounds, wind);
    }

    this.handleFeeding(grid);
    this.handleReproduction();
    this.handleDeath();

    this.organisms = this.organisms.filter(o => o.alive);

    this.tracker.record(this.tick, this.getPopulationCounts());

    if (this.tick % 6 === 0) this.detectEvents();
    this.checkAndRevive();
  }

  private steer(o: IOrganism, grid: SpatialGrid<IOrganism>): void {
    if (o.diet.length === 0) return;
    
    const radius = 55 + o.size * 3;
    const nearby = grid.queryNear({ x: o.x, y: o.y }, radius);
    
    let best: IOrganism | null = null;
    let bestDist = radius * radius;
    
    for (const p of nearby) {
      if (p === o || !p.alive) continue;
      if (!o.diet.includes(p.speciesId)) continue;
      
      const dx = p.x - o.x;
      const dy = p.y - o.y;
      const dist = dx * dx + dy * dy;
      
      if (dist < bestDist) {
        bestDist = dist;
        best = p;
      }
    }
    
    if (best) {
      o.vx += (best.x - o.x) * 0.015;
      o.vy += (best.y - o.y) * 0.015;
    }
  }

  private handleFeeding(grid: SpatialGrid<IOrganism>): void {
    for (const predator of this.organisms) {
      if (!predator.alive || predator.diet.length === 0) continue;
      
      const perception = predator.size * 7;
      const nearby = grid.queryNear({ x: predator.x, y: predator.y }, perception);
      const reach = predator.size + 5;
      
      for (const prey of nearby) {
        if (prey === predator || !prey.alive) continue;
        if (!predator.diet.includes(prey.speciesId)) continue;
        
        const dx = predator.x - prey.x;
        const dy = predator.y - prey.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        if (dist <= reach + prey.size) {
          prey.alive = false;
          predator.energy = Math.min(
            predator.maxEnergy,
            predator.energy + predator.dietEnergy
          );
          this.predationCount += 1;
          
          if (Math.random() < 0.02) {
            this.logger.addEvent({
              type: 'predation',
              message: `🐺 ${SPECIES_CONFIG[predator.speciesId].nameRu} съел ${SPECIES_CONFIG[prey.speciesId].nameRu}`,
              species: predator.speciesId,
              tick: this.tick,
            });
          }
          break;
        }
      }
    }
  }

    /**
   * РАЗМНОЖЕНИЕ — С ЖЁСТКИМ ЛИМИТОМ (НЕ БОЛЬШЕ 50 РОЖДЕНИЙ)
   */
  private handleReproduction(): void {
    // ⛔ ЕСЛИ УЖЕ 50 РОЖДЕНИЙ — НЕ РАЗМНОЖАЕМСЯ ВООБЩЕ
    if (this.birthCount >= 50) return;
    
    const reproFactor = this.weather.getReproductionFactor();
    const counts = this.getPopulationCounts();
    const newborns: IOrganism[] = [];

    for (const o of this.organisms) {
      if (!o.alive || !o.canReproduce()) continue;
      
      // ⛔ ЕСЛИ ЛИМИТ ДОСТИГНУТ — ПРЕРЫВАЕМ
      if (this.birthCount >= 50) break;
      
      const config = SPECIES_CONFIG[o.speciesId];
      if ((counts[o.speciesId] ?? 0) >= config.populationCap) continue;
      
      // ЭКСТРЕМАЛЬНО МАЛЕНЬКИЙ ШАНС
      const probability = o.reproductionRate * reproFactor * 0.3;
      if (Math.random() < probability) {
        const cost = o.reproductionThreshold * 0.25;
        o.energy -= cost;
        o.reproductionCooldown = 40; // ДОЛГИЙ КУЛДАУН
        
        const child = this.createOrganism(
          o.speciesId,
          o.x + (Math.random() - 0.5) * 32,
          o.y + (Math.random() - 0.5) * 32
        );
        
        if (child) {
          child.energy = child.maxEnergy * 0.4;
          newborns.push(child);
          this.birthCount += 1;
          
          if (Math.random() < 0.05) {
            this.logger.addEvent({
              type: 'birth',
              message: `🐣 Родился ${config.nameRu} (${this.birthCount}/50)`,
              species: o.speciesId,
              tick: this.tick,
            });
          }
        }
      }
    }

    if (newborns.length > 0) {
      this.organisms.push(...newborns);
    }
  }

  private handleDeath(): void {
    const mortFactor = this.weather.getMortalityFactor();
    
    for (const o of this.organisms) {
      if (!o.alive) continue;
      
      let die = false;
      
      if (o.energy <= 0) die = true;
      else if (o.age >= o.maxAge) die = true;
      else if (Math.random() < 0.0006 * (1 + mortFactor)) die = true;
      
      if (die) {
        o.alive = false;
        this.deathCount += 1;
        
        if (Math.random() < 0.01) {
          this.logger.addEvent({
            type: 'death',
            message: `💀 ${SPECIES_CONFIG[o.speciesId].nameRu} погиб`,
            species: o.speciesId,
            tick: this.tick,
          });
        }
      }
    }
  }

  private checkAndRevive(): void {
    const alive = this.organisms.filter(o => o.alive);
    const total = alive.length;
    
    if (total === 0 && !this.collapsed && this.tick > 20) {
      this.collapsed = true;
      this.logger.addEvent({
        type: 'crash',
        message: '💀 Экосистема полностью разрушена',
        tick: this.tick,
      });
    }
  }

  private getPopulationCounts(): Record<SpeciesType, number> {
    const counts: Record<SpeciesType, number> = {
      tree: 0, grass: 0, insect: 0, herbivore: 0, predator: 0, scavenger: 0
    };
    for (const organism of this.organisms) {
      if (organism.alive) {
        counts[organism.speciesId] = (counts[organism.speciesId] ?? 0) + 1;
      }
    }
    return counts;
  }

  private detectEvents(): void {
    const counts = this.getPopulationCounts();
    const history = this.tracker.getLast(5);

    for (const [speciesId, config] of Object.entries(SPECIES_CONFIG)) {
      const id = speciesId as SpeciesType;
      const current = counts[id] || 0;
      const prev = history.length > 0 ? history[history.length - 1]?.counts[id] || 0 : 0;
      
      if (prev > 0 && current === 0 && this.tick - this.lastLogTick > 30) {
        this.logger.addEvent({
          type: 'extinction',
          message: `⚠️ ${config.nameRu} вымерли!`,
          species: id,
          tick: this.tick,
        });
        this.lastLogTick = this.tick;
      } else if (prev === 0 && current > 0 && this.tick - this.lastLogTick > 30) {
        this.logger.addEvent({
          type: 'invasion',
          message: `🌿 ${config.nameRu} вновь появились`,
          species: id,
          tick: this.tick,
        });
        this.lastLogTick = this.tick;
      } else if (current > prev * 2.2 && current - prev > 8 && this.tick - this.lastLogTick > 30) {
        this.logger.addEvent({
          type: 'boom',
          message: `📈 Всплеск популяции ${config.nameRu}!`,
          species: id,
          tick: this.tick,
        });
        this.lastLogTick = this.tick;
      } else if (current < prev * 0.45 && prev - current > 8 && this.tick - this.lastLogTick > 30) {
        this.logger.addEvent({
          type: 'crash',
          message: `📉 Крах популяции ${config.nameRu}`,
          species: id,
          tick: this.tick,
        });
        this.lastLogTick = this.tick;
      }
    }
  }

  getStats(): EcosystemStats {
    const counts = this.getPopulationCounts();
    const total = Object.values(counts).reduce((a, b) => a + b, 0);
    
    return {
      tick: this.tick,
      totalOrganisms: total,
      bySpecies: counts,
      births: this.birthCount,
      deaths: this.deathCount,
      predations: this.predationCount,
      biodiversityIndex: this.tracker.getBiodiversityIndex(),
      totalBiomass: this.organisms.reduce((sum, o) => sum + (o.alive ? o.size : 0), 0),
    };
  }

  getEvents(): EcosystemEvent[] {
    return this.logger.getEvents();
  }

  getWeather(): WeatherData {
    return this.weather.data;
  }

  toggleRun(): void {
    this.isRunning = !this.isRunning;
  }

  reset(): void {
    this.organisms = [];
    this.tick = 0;
    this.birthCount = 0;
    this.deathCount = 0;
    this.predationCount = 0;
    this.collapsed = false;
    this.lastLogTick = 0;
    this.logger.clear();
    this.tracker.clear();
    this.initialize();
    this.logger.addEvent({
      type: 'reset',
      message: '🔄 Симуляция сброшена',
      tick: this.tick,
    });
  }

  setSeason(season: 'spring' | 'summer' | 'autumn' | 'winter'): void {
    this.weather.setSeason(season);
    this.logger.addEvent({
      type: 'season_change',
      message: `🍂 Сезон изменён на ${season}`,
      tick: this.tick,
    });
  }

  setAutoSeason(enabled: boolean): void {
    this.autoSeason = enabled;
    this.logger.addEvent({
      type: 'weather_change',
      message: `🔄 Автосмена сезонов: ${enabled ? 'включена' : 'выключена'}`,
      tick: this.tick,
    });
  }
}