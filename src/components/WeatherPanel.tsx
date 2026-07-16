import React from 'react';
import type { WeatherData, Season } from '../types';

interface WeatherPanelProps {
  weather: WeatherData;
  onWeatherChange: (param: keyof WeatherData, value: number) => void;
  onSeasonChange: (season: Season) => void;
}

const WeatherPanel: React.FC<WeatherPanelProps> = ({
  weather,
  onWeatherChange,
  onSeasonChange,
}) => {
  const seasons: { value: Season; emoji: string; label: string }[] = [
    { value: 'spring', emoji: '🌸', label: 'весна' },
    { value: 'summer', emoji: '☀️', label: 'лето' },
    { value: 'autumn', emoji: '🍂', label: 'осень' },
    { value: 'winter', emoji: '❄️', label: 'зима' },
  ];

  return (
    <div className="card-weather">
      <div className="card-head">
        <span className="card-icon">🌤️</span>
        <span className="card-title">Время года</span>
      </div>

      <div className="weather-seasons">
        {seasons.map((s) => (
          <button
            key={s.value}
            className={`season-pill ${weather.season === s.value ? 'active' : ''}`}
            onClick={() => onSeasonChange(s.value)}
          >
            <span>{s.emoji}</span>
            <span>{s.label}</span>
          </button>
        ))}
      </div>

      <div className="weather-sliders">
        <div className="wslider">
          <div className="wslider-head">
            <span>🌡️</span>
            <span>температура</span>
            <span className="wval">{Math.round(weather.temperature)}°C</span>
          </div>
          <input
            type="range"
            min="-10"
            max="40"
            value={weather.temperature}
            onChange={(e) => onWeatherChange('temperature', Number(e.target.value))}
          />
        </div>
        <div className="wslider">
          <div className="wslider-head">
            <span>☀️</span>
            <span>свет</span>
            <span className="wval">{Math.round(weather.sunlight)}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={weather.sunlight}
            onChange={(e) => onWeatherChange('sunlight', Number(e.target.value))}
          />
        </div>
        <div className="wslider">
          <div className="wslider-head">
            <span>💧</span>
            <span>осадки</span>
            <span className="wval">{Math.round(weather.rainfall)}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={weather.rainfall}
            onChange={(e) => onWeatherChange('rainfall', Number(e.target.value))}
          />
        </div>
        <div className="wslider">
          <div className="wslider-head">
            <span>💨</span>
            <span>ветер</span>
            <span className="wval">{Math.round(weather.wind)}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={weather.wind}
            onChange={(e) => onWeatherChange('wind', Number(e.target.value))}
          />
        </div>
      </div>

      <style>{`
        .card-weather {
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
        .weather-seasons {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 6px;
          margin-bottom: 14px;
        }
        .season-pill {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 2px;
          padding: 6px 4px;
          border: 2px solid rgba(120, 200, 120, 0.08);
          border-radius: 14px;
          background: rgba(255, 255, 255, 0.02);
          color: #7a9a7a;
          cursor: pointer;
          transition: 0.25s;
          font-size: 11px;
        }
        .season-pill:hover { background: rgba(255, 255, 255, 0.04); }
        .season-pill.active {
          border-color: #6bcb8a;
          background: rgba(107, 203, 138, 0.08);
          color: #d4edc9;
        }
        .season-pill span:first-child { font-size: 18px; }
        .weather-sliders {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .wslider {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }
        .wslider-head {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #7a9a7a;
          font-size: 12px;
        }
        .wslider-head span:nth-child(2) {
          flex: 1;
          text-transform: lowercase;
        }
        .wval {
          color: #d4edc9;
          font-weight: 500;
          font-size: 13px;
        }
        .wslider input[type="range"] {
          width: 100%;
          height: 3px;
          background: rgba(107, 203, 138, 0.12);
          border-radius: 2px;
          appearance: none;
          outline: none;
        }
        .wslider input[type="range"]::-webkit-slider-thumb {
          appearance: none;
          width: 14px;
          height: 14px;
          border-radius: 50%;
          background: #6bcb8a;
          cursor: pointer;
          box-shadow: 0 0 16px rgba(107, 203, 138, 0.15);
        }
      `}</style>
    </div>
  );
};

export default WeatherPanel;