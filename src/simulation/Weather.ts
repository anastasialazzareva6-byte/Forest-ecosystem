import type { WeatherData, Season } from '../types';

export class WeatherSystem {
  data: WeatherData;

  constructor() {
    this.data = {
      temperature: 20,
      sunlight: 70,
      rainfall: 20,
      wind: 15,
      season: 'summer',
    };
  }

  update(tick: number, autoSeason: boolean): void {
    // Автосмена сезонов только если включена
    if (autoSeason && tick > 0 && tick % 150 === 0) {
      this.advanceSeason();
    }

    // Больше НЕ меняем погоду автоматически!
    // Только пользователь через ползунки
  }

  advanceSeason(): void {
    const seasons: Season[] = ['spring', 'summer', 'autumn', 'winter'];
    const currentIndex = seasons.indexOf(this.data.season);
    this.data.season = seasons[(currentIndex + 1) % 4];

    switch (this.data.season) {
      case 'spring':
        this.data.temperature = 14;
        this.data.sunlight = 65;
        break;
      case 'summer':
        this.data.temperature = 24;
        this.data.sunlight = 88;
        break;
      case 'autumn':
        this.data.temperature = 9;
        this.data.sunlight = 40;
        break;
      case 'winter':
        this.data.temperature = 1;
        this.data.sunlight = 20;
        break;
    }
  }

  setSeason(season: Season): void {
    this.data.season = season;
    switch (season) {
      case 'spring':
        this.data.temperature = 14;
        this.data.sunlight = 65;
        break;
      case 'summer':
        this.data.temperature = 24;
        this.data.sunlight = 88;
        break;
      case 'autumn':
        this.data.temperature = 9;
        this.data.sunlight = 40;
        break;
      case 'winter':
        this.data.temperature = 1;
        this.data.sunlight = 20;
        break;
    }
  }

  getMetabolismFactor(): number {
    const temp = this.data.temperature;
    if (temp < 0 || temp > 35) return 0.4;
    if (temp < 5) return 0.6;
    if (temp > 30) return 0.7;
    return 1.0;
  }

  getReproductionFactor(): number {
    const temp = this.data.temperature;
    if (temp >= 12 && temp <= 28) return 1.3;
    if (temp >= 8 && temp <= 32) return 1.0;
    if (temp >= 3 && temp <= 37) return 0.6;
    return 0.2;
  }

  getMortalityFactor(): number {
    let factor = 0;
    if (this.data.temperature < -3) factor += 0.2;
    if (this.data.temperature > 36) factor += 0.2;
    if (this.data.rainfall > 90) factor += 0.15;
    if (this.data.rainfall < 3) factor += 0.1;
    if (this.data.sunlight < 5) factor += 0.1;
    return factor;
  }

  getPhotosynthesisFactor(): number {
    const lightFactor = this.data.sunlight / 100;
    const tempFactor = Math.max(0, 1 - Math.abs(this.data.temperature - 20) / 35);
    return lightFactor * tempFactor;
  }

  getWindEffect(): { x: number; y: number } {
    const angle = Math.random() * Math.PI * 2;
    const strength = this.data.wind / 100;
    return {
      x: Math.cos(angle) * strength * 0.015,
      y: Math.sin(angle) * strength * 0.015,
    };
  }
}