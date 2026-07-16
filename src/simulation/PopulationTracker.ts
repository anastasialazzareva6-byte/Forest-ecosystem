import type { SpeciesType } from '../types';

export interface PopulationRecord {
  tick: number;
  counts: Record<SpeciesType, number>;
}

export class PopulationTracker {
  private history: PopulationRecord[] = [];
  private maxHistory: number = 500;

  record(tick: number, counts: Record<SpeciesType, number>): void {
    this.history.push({ tick, counts: { ...counts } });
    if (this.history.length > this.maxHistory) {
      this.history.shift();
    }
  }

  getLast(n: number = 10): PopulationRecord[] {
    return this.history.slice(-n);
  }

  getHistory(): PopulationRecord[] {
    return [...this.history];
  }

  getTrend(speciesId: SpeciesType): 'up' | 'down' | 'stable' {
    if (this.history.length < 3) return 'stable';
    
    const recent = this.history.slice(-5);
    const values = recent.map(r => r.counts[speciesId] || 0);
    
    if (values.length < 2) return 'stable';
    const last = values[values.length - 1];
    const prev = values[values.length - 2];
    
    if (last > prev * 1.15) return 'up';
    if (last < prev * 0.85) return 'down';
    return 'stable';
  }

  getBiodiversityIndex(): number {
    if (this.history.length === 0) return 0;
    
    const latest = this.history[this.history.length - 1];
    const counts = Object.values(latest.counts).filter(c => c > 0);
    const total = counts.reduce((a, b) => a + b, 0);
    
    if (total === 0) return 0;
    
    let shannon = 0;
    for (const count of counts) {
      const p = count / total;
      shannon -= p * Math.log(p);
    }
    return shannon;
  }

  clear(): void {
    this.history = [];
  }
}