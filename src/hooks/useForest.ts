import { useState, useEffect, useRef, useCallback } from 'react';
import { Forest } from '../simulation/Forest';
import type { SpeciesType, WeatherData, EcosystemStats, EcosystemEvent } from '../types';

export function useForest(width: number, height: number) {
  const [forest] = useState(() => new Forest(width, height));
  const [isRunning, setIsRunning] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [stats, setStats] = useState<EcosystemStats>(forest.getStats());
  const [events, setEvents] = useState<EcosystemEvent[]>([]);
  const [weather, setWeather] = useState<WeatherData>(forest.getWeather());
  const animationRef = useRef<number>();
  const frameCount = useRef(0);

  useEffect(() => {
    forest.initialize();
    setStats(forest.getStats());
    setEvents(forest.getEvents());
    setWeather(forest.getWeather());
  }, []);

  const animate = useCallback(() => {
    if (!isRunning) {
      animationRef.current = requestAnimationFrame(animate);
      return;
    }

    // Обновляем каждый кадр, но с ограничением по скорости
    const steps = Math.min(speed, 8);
    for (let i = 0; i < steps; i++) {
      forest.tickSimulation();
    }

    setStats(forest.getStats());
    setEvents(forest.getEvents());
    setWeather(forest.getWeather());

    animationRef.current = requestAnimationFrame(animate);
  }, [isRunning, speed, forest]);

  useEffect(() => {
    animate();
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [animate]);

  const toggleRun = useCallback(() => {
    forest.isRunning = !forest.isRunning;
    setIsRunning(forest.isRunning);
  }, [forest]);

  const step = useCallback(() => {
    if (!isRunning) {
      forest.tickSimulation();
      setStats(forest.getStats());
      setEvents(forest.getEvents());
      setWeather(forest.getWeather());
    }
  }, [forest, isRunning]);

  const reset = useCallback(() => {
    forest.reset();
    setStats(forest.getStats());
    setEvents(forest.getEvents());
    setWeather(forest.getWeather());
    setIsRunning(false);
    forest.isRunning = false;
  }, [forest]);

  const addOrganisms = useCallback((speciesId: SpeciesType, count: number) => {
    forest.addOrganisms(speciesId, count);
    setStats(forest.getStats());
    setEvents(forest.getEvents());
  }, [forest]);

  const setSeason = useCallback((season: 'spring' | 'summer' | 'autumn' | 'winter') => {
    forest.setSeason(season);
    setWeather(forest.getWeather());
    setEvents(forest.getEvents());
  }, [forest]);

  const setWeatherParam = useCallback((param: keyof WeatherData, value: number) => {
    (forest.weather.data[param] as number) = value;
    setWeather(forest.getWeather());
  }, [forest]);

  return {
    forest,
    isRunning,
    speed,
    setSpeed,
    stats,
    events,
    weather,
    toggleRun,
    step,
    reset,
    addOrganisms,
    setSeason,
    setWeatherParam,
  };
}