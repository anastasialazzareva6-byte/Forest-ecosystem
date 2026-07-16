import React from 'react';
import { Play, Pause, SkipForward, RotateCcw, Zap, Plus } from 'lucide-react';
import type { SpeciesType } from '../types';
import { SPECIES_CONFIG } from '../data/speciesConfig';

interface ControlPanelProps {
  isRunning: boolean;
  speed: number;
  onToggle: () => void;
  onStep: () => void;
  onReset: () => void;
  onSpeedChange: (speed: number) => void;
  onAddSpecies: (speciesId: SpeciesType, count: number) => void;
  autoSeason: boolean;
  onAutoSeasonToggle: () => void;
}

const ControlPanel: React.FC<ControlPanelProps> = ({
  isRunning,
  speed,
  onToggle,
  onStep,
  onReset,
  onSpeedChange,
  onAddSpecies,
  autoSeason,
  onAutoSeasonToggle,
}) => {
  return (
    <div className="card-control">
      <div className="card-head">
        <span className="card-icon">🎮</span>
        <span className="card-title">Управление</span>
      </div>

      <div className="ctrl-main-row">
        <button className="btn-circle play" onClick={onToggle}>
          {isRunning ? <Pause size={20} /> : <Play size={20} />}
        </button>
        <button className="btn-circle step" onClick={onStep} disabled={isRunning}>
          <SkipForward size={18} />
        </button>
        <button className="btn-circle reset" onClick={onReset}>
          <RotateCcw size={18} />
        </button>
        <div className="speed-group">
          <Zap size={14} />
          <input
            type="range"
            min="1"
            max="8"
            value={speed}
            onChange={(e) => onSpeedChange(Number(e.target.value))}
          />
          <span className="speed-label">{speed}x</span>
        </div>
      </div>

      <div className="ctrl-auto">
        <label className="toggle-switch">
          <input type="checkbox" checked={autoSeason} onChange={onAutoSeasonToggle} />
          <span className="toggle-track"></span>
          <span className="toggle-text">🔄 автопогода</span>
        </label>
      </div>

      <div className="ctrl-species">
        <span className="species-label">➕ выпустить</span>
        <div className="species-pills">
          {Object.entries(SPECIES_CONFIG).map(([id, config]) => (
            <button
              key={id}
              className="pill-add"
              style={{ 
                background: `rgba(${hexToRgb(config.color)}, 0.15)`,
                borderColor: config.color,
              }}
              onClick={() => onAddSpecies(id as SpeciesType, 12)}
            >
              <span>{config.emoji}</span>
              <span className="pill-plus">+</span>
            </button>
          ))}
        </div>
      </div>

      <style>{`
        .card-control {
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
          margin-bottom: 14px;
        }
        .card-icon { font-size: 20px; }
        .card-title {
          color: #d4edc9;
          font-size: 14px;
          font-weight: 500;
          letter-spacing: 0.5px;
        }
        .ctrl-main-row {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 12px;
        }
        .btn-circle {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          border: 1px solid rgba(120, 200, 120, 0.15);
          background: rgba(255, 255, 255, 0.04);
          color: #d4edc9;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s;
        }
        .btn-circle:hover {
          background: rgba(255, 255, 255, 0.08);
          transform: scale(1.04);
        }
        .btn-circle:disabled {
          opacity: 0.3;
          cursor: not-allowed;
          transform: none;
        }
        .btn-circle.play { border-color: #6bcb8a; }
        .btn-circle.play:hover { background: rgba(107, 203, 138, 0.15); }
        .btn-circle.step { border-color: #f5b86b; }
        .btn-circle.step:hover { background: rgba(245, 184, 107, 0.15); }
        .btn-circle.reset { border-color: #f58b8b; }
        .btn-circle.reset:hover { background: rgba(245, 139, 139, 0.15); }
        .speed-group {
          flex: 1;
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 0 8px;
          color: #7a9a7a;
        }
        .speed-group input {
          flex: 1;
          height: 3px;
          background: rgba(107, 203, 138, 0.2);
          border-radius: 2px;
          appearance: none;
          outline: none;
        }
        .speed-group input::-webkit-slider-thumb {
          appearance: none;
          width: 14px;
          height: 14px;
          border-radius: 50%;
          background: #6bcb8a;
          cursor: pointer;
        }
        .speed-label {
          color: #d4edc9;
          font-size: 13px;
          font-weight: 500;
          min-width: 24px;
        }
        .ctrl-auto {
          margin-bottom: 12px;
          padding: 2px 0;
        }
        .toggle-switch {
          display: flex;
          align-items: center;
          gap: 12px;
          cursor: pointer;
          color: #7a9a7a;
          font-size: 13px;
        }
        .toggle-switch input { display: none; }
        .toggle-track {
          width: 36px;
          height: 20px;
          background: rgba(255, 255, 255, 0.06);
          border-radius: 12px;
          position: relative;
          transition: 0.3s;
          flex-shrink: 0;
        }
        .toggle-track::after {
          content: '';
          position: absolute;
          width: 16px;
          height: 16px;
          background: #7a9a7a;
          border-radius: 50%;
          top: 2px;
          left: 2px;
          transition: 0.3s;
        }
        .toggle-switch input:checked + .toggle-track {
          background: rgba(107, 203, 138, 0.25);
        }
        .toggle-switch input:checked + .toggle-track::after {
          left: 18px;
          background: #6bcb8a;
        }
        .toggle-text { color: #a0c4a0; }
        .ctrl-species {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
        }
        .species-label {
          color: #7a9a7a;
          font-size: 13px;
        }
        .species-pills {
          display: flex;
          gap: 6px;
          flex-wrap: wrap;
        }
        .pill-add {
          display: flex;
          align-items: center;
          gap: 2px;
          padding: 4px 10px 4px 8px;
          border: 2px solid;
          border-radius: 20px;
          background: rgba(255, 255, 255, 0.03);
          color: #d4edc9;
          cursor: pointer;
          transition: all 0.2s;
          font-size: 14px;
        }
        .pill-add:hover {
          transform: scale(1.06);
          background: rgba(255, 255, 255, 0.06);
        }
        .pill-plus {
          font-size: 12px;
          opacity: 0.5;
          margin-left: 1px;
        }
      `}</style>
    </div>
  );
};

function hexToRgb(hex: string): string {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}` : '255, 255, 255';
}

export default ControlPanel;