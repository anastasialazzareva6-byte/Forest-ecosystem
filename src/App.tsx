import React, { useState } from 'react';
import ForestCanvas from './components/ForestCanvas';
import ControlPanel from './components/ControlPanel';
import WeatherPanel from './components/WeatherPanel';
import StatisticsPanel from './components/StatisticsPanel';
import SpeciesLegend from './components/SpeciesLegend';
import EventLog from './components/EventLog';
import PopulationChart from './components/PopulationChart';
import { useForest } from './hooks/useForest';
import { useForestData } from './hooks/useForestData';
import './styles/global.css';

function App() {
  const {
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
  } = useForest(700, 450);

  const { speciesList } = useForestData(forest);
  const [autoSeason, setAutoSeason] = useState(false);

  const getTrends = () => {
    const trends: Record<string, 'up' | 'down' | 'stable'> = {};
    for (const species of speciesList) {
      trends[species.id] = forest.tracker.getTrend(species.id);
    }
    return trends;
  };

  const handleAutoSeasonToggle = () => {
    const newValue = !autoSeason;
    setAutoSeason(newValue);
    forest.setAutoSeason(newValue);
  };

  const chartData = forest.tracker.getHistory().slice(-100).map(record => ({
    tick: record.tick,
    ...record.counts,
  }));

  return (
    <div className="app-dashboard">
      {/* Заголовок по центру */}
      <header className="dashboard-header">
        <div className="header-center">
          <span className="brand-icon">🌿</span>
          <h1>Лесная экосистема</h1>
          <span className="brand-sub">интерактивная симуляция</span>
        </div>
      </header>

      {/* Основная сетка — панели СЛЕВА, холст СПРАВА */}
      <div className="dashboard-grid mirrored">
        {/* Левая колонка — все панели управления */}
        <div className="dashboard-left">
          <ControlPanel
            isRunning={isRunning}
            speed={speed}
            onToggle={toggleRun}
            onStep={step}
            onReset={reset}
            onSpeedChange={setSpeed}
            onAddSpecies={addOrganisms}
            autoSeason={autoSeason}
            onAutoSeasonToggle={handleAutoSeasonToggle}
          />
          <WeatherPanel
            weather={weather}
            onWeatherChange={setWeatherParam}
            onSeasonChange={setSeason}
          />
          <SpeciesLegend counts={stats.bySpecies} trends={getTrends()} />
          <StatisticsPanel stats={stats} />
          <EventLog events={events} />
        </div>

        {/* Правая колонка — холст + график + мини-статистика под холстом */}
        <div className="dashboard-right">
          <div className="canvas-wrapper-dash">
            <ForestCanvas forest={forest} weather={weather} width={700} height={450} />
            {/* Мини-статистика ПОД ХОЛСТОМ */}
            <div className="canvas-footer-stats">
              <div className="footer-stat">
                <span className="footer-num">{stats.totalOrganisms}</span>
                <span className="footer-label">всего</span>
              </div>
              <div className="footer-stat">
                <span className="footer-num" style={{ color: '#6bcb8a' }}>{stats.births}</span>
                <span className="footer-label">рождений</span>
              </div>
              <div className="footer-stat">
                <span className="footer-num" style={{ color: '#f58b8b' }}>{stats.deaths}</span>
                <span className="footer-label">смертей</span>
              </div>
              <div className="footer-stat">
                <span className="footer-num" style={{ color: '#f5b86b' }}>{stats.predations}</span>
                <span className="footer-label">хищничеств</span>
              </div>
              <div className="footer-status">
                <span className={`footer-dot ${isRunning ? 'live' : 'paused'}`}></span>
                <span className="footer-status-text">{isRunning ? 'LIVE' : 'ПАУЗА'}</span>
              </div>
            </div>
          </div>
          <div className="chart-wrapper-dash">
            <PopulationChart data={chartData} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;