import React from 'react';
import { SPECIES_CONFIG } from '../data/speciesConfig';
import type { SpeciesType } from '../types';

interface SpeciesLegendProps {
  counts: Record<SpeciesType, number>;
  trends: Record<SpeciesType, 'up' | 'down' | 'stable'>;
}

const SpeciesLegend: React.FC<SpeciesLegendProps> = ({ counts, trends }) => {
  const trendIcons = { up: '↗', down: '↘', stable: '→' };
  const trendColors = { up: '#6bcb8a', down: '#f58b8b', stable: '#f5b86b' };

  return (
    <div className="card-legend">
      <div className="card-head">
        <span className="card-icon">🌿</span>
        <span className="card-title">Виды</span>
      </div>
      <div className="legend-compact">
        {Object.entries(SPECIES_CONFIG).map(([id, config]) => {
          const count = counts[id as SpeciesType] || 0;
          const trend = trends[id as SpeciesType] || 'stable';
          const pct = config.populationCap > 0 ? Math.min(100, (count / config.populationCap) * 100) : 0;

          return (
            <div key={id} className="legend-row">
              <span className="leg-emoji">{config.emoji}</span>
              <span className="leg-name">{config.nameRu}</span>
              <div className="leg-bar-track">
                <div className="leg-bar-fill" style={{ width: `${pct}%`, background: config.color }} />
              </div>
              <span className="leg-count">{count}</span>
              <span className="leg-trend" style={{ color: trendColors[trend] }}>{trendIcons[trend]}</span>
            </div>
          );
        })}
      </div>

      <style>{`
        .card-legend {
          background: rgba(30, 50, 40, 0.55);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border: 1px solid rgba(120, 200, 120, 0.1);
          border-radius: 20px;
          padding: 18px 20px;
        }
        .card-head {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 12px;
        }
        .card-icon { font-size: 20px; }
        .card-title {
          color: #d4edc9;
          font-size: 14px;
          font-weight: 500;
          letter-spacing: 0.5px;
        }
        .legend-compact {
          display: flex;
          flex-direction: column;
          gap: 5px;
        }
        .legend-row {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 13px;
        }
        .leg-emoji { font-size: 16px; width: 22px; }
        .leg-name {
          color: #d4edc9;
          font-size: 12px;
          min-width: 60px;
        }
        .leg-bar-track {
          flex: 1;
          height: 4px;
          background: rgba(255, 255, 255, 0.04);
          border-radius: 4px;
          overflow: hidden;
        }
        .leg-bar-fill {
          height: 100%;
          border-radius: 4px;
          transition: width 0.6s ease;
        }
        .leg-count {
          color: #a0c4a0;
          font-size: 12px;
          font-weight: 500;
          min-width: 24px;
          text-align: right;
        }
        .leg-trend {
          font-size: 14px;
          min-width: 20px;
          text-align: center;
        }
      `}</style>
    </div>
  );
};

export default SpeciesLegend;