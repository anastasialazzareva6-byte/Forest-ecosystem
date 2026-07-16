// Типы видов
export type SpeciesType = 'tree' | 'grass' | 'insect' | 'herbivore' | 'predator' | 'scavenger';

// Трофические уровни
export type TrophicLevel = 'producer' | 'primary' | 'secondary' | 'tertiary' | 'decomposer';

// Сезоны
export type Season = 'spring' | 'summer' | 'autumn' | 'winter';

// Типы событий
export type EventType = 
  | 'birth' | 'death' | 'predation' | 'reproduction' 
  | 'extinction' | 'invasion' | 'boom' | 'crash'
  | 'season_change' | 'weather_change' | 'reset' | 'start';

// Интерфейс вида (конфигурация)
export interface SpeciesConfig {
  id: SpeciesType;
  name: string;
  nameRu: string;
  emoji: string;
  color: string;
  size: number;
  maxEnergy: number;
  maxAge: number;
  reproductionThreshold: number;
  reproductionRate: number;
  metabolism: number;
  speed: number;
  diet: SpeciesType[];
  dietEnergy: number;
  populationCap: number;
  initialPopulation: number;
  trophic: TrophicLevel;
}

// Интерфейс организма
export interface IOrganism {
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
  reproductionCooldown: number;
  
  // Методы
  move(bounds: { width: number; height: number }, wind: number): void;
  tick(metabolismFactor: number, photoFactor: number, bounds: { width: number; height: number }, wind: number): void;
  canReproduce(): boolean;
  getEnergyLevel(): number;
  specialBehavior(weather: WeatherData, neighbors: IOrganism[]): void;
}

// Погодные данные
export interface WeatherData {
  temperature: number;
  sunlight: number;
  rainfall: number;
  wind: number;
  season: Season;
}

// Статистика
export interface EcosystemStats {
  tick: number;
  totalOrganisms: number;
  bySpecies: Record<SpeciesType, number>;
  births: number;
  deaths: number;
  predations: number;
  biodiversityIndex: number;
  totalBiomass: number;
}

// Событие
export interface EcosystemEvent {
  id: string;
  tick: number;
  type: EventType;
  message: string;
  species?: SpeciesType;
  timestamp: number;
}