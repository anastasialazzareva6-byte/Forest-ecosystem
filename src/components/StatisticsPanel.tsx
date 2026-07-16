import React from 'react';
import type { EcosystemStats } from '../types';

interface StatisticsPanelProps {
  stats: EcosystemStats;
}

const StatisticsPanel: React.FC<StatisticsPanelProps> = ({ stats }) => {
  const items = [
    { label: '👥 всего', value: stats.totalOrganisms, color: '#6bcb8a' },
    { label: '🐣 рождений', value: stats.births, color: '#6bcb8a' },
    { label: '💀 смертей', value: stats.deaths, color: '#f58b8b' },
    { label: '⚔️ хищничеств', value: stats.predations, color: '#f5b86b' },
    { label: '📦 биомасса', value: Math.round(stats.totalBiomass), color: '#a0c4a0' },
    { label: '🧬 биоразнообразие', value: stats.biodiversityIndex.toFixed(2), color: '#8ab8f5' },
  ];

  return (
    <div className="card-stats">
      <div className="card-head">
        <span className="card-icon">📊</span>
        <span className="card-title">Статистика</span>
      </div>
      <div className="stats-grid-mini">
        {items.map((item, i) => (
          <div key={i} className="stat-mini" style={{ borderColor: item.color }}>
            <span className="stat-mini-label">{item.label}</span>
            <span className="stat-mini-value" style={{ color: item.color }}>{item.value}</span>
          </div>
        ))}
      </div>

      <style>{`
        .card-stats {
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
        .stats-grid-mini {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 6px;
        }
        .stat-mini {
          background: rgba(255, 255, 255, 0.02);
          border-left: 3px solid;
          border-radius: 8px;
          padding: 8px 10px;
        }
        .stat-mini-label {
          display: block;
          color: #7a9a7a;
          font-size: 10px;
          text-transform: lowercase;
          letter-spacing: 0.3px;
        }
        .stat-mini-value {
          font-size: 18px;
          font-weight: 600;
        }
      `}</style>
    </div>
  );
};

export default StatisticsPanel;