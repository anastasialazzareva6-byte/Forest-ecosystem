import type { EcosystemEvent, EventType, SpeciesType } from '../types';

export class EventLogger {
  private static instance: EventLogger;
  private events: EcosystemEvent[] = [];
  private maxEvents: number = 200;
  private listeners: ((event: EcosystemEvent) => void)[] = [];

  private constructor() {}

  static getInstance(): EventLogger {
    if (!EventLogger.instance) {
      EventLogger.instance = new EventLogger();
    }
    return EventLogger.instance;
  }

  addEvent(data: { 
    type: EventType; 
    message: string; 
    species?: SpeciesType; 
    tick: number;
  }): void {
    const event: EcosystemEvent = {
      id: crypto.randomUUID(),
      tick: data.tick,
      type: data.type,
      message: data.message,
      species: data.species,
      timestamp: Date.now(),
    };

    this.events.unshift(event);
    if (this.events.length > this.maxEvents) {
      this.events.pop();
    }

    this.listeners.forEach(listener => listener(event));
  }

  getEvents(): EcosystemEvent[] {
    return [...this.events];
  }

  clear(): void {
    this.events = [];
  }

  subscribe(listener: (event: EcosystemEvent) => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }
}