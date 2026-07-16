import { useMemo } from 'react';
import { Forest } from '../simulation/Forest';
import { SPECIES_CONFIG } from '../data/speciesConfig';
import type { SpeciesType } from '../types';

export function useForestData(forest: Forest) {
  const organisms = useMemo(() => {
    return forest.organisms.filter(o => o.alive);
  }, [forest.organisms]);

  const populationData = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const [id, config] of Object.entries(SPECIES_CONFIG)) {
      counts[config.nameRu] = forest.organisms.filter(o => 
        o.speciesId === id && o.alive
      ).length;
    }
    return counts;
  }, [forest.organisms]);

  const speciesList = useMemo(() => {
    return Object.entries(SPECIES_CONFIG).map(([id, config]) => {
      const count = forest.organisms.filter(o => o.speciesId === id && o.alive).length;
      const maxCount = config.populationCap;
      return {
        id: id as SpeciesType,
        name: config.nameRu,
        emoji: config.emoji,
        color: config.color,
        count,
        maxCount,
        percentage: maxCount > 0 ? (count / maxCount) * 100 : 0,
      };
    });
  }, [forest.organisms]);

  return {
    organisms,
    populationData,
    speciesList,
    total: organisms.length,
  };
}