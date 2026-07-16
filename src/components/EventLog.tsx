import React, { useRef, useEffect } from 'react';
import type { EcosystemEvent, EventType } from '../types';

interface EventLogProps {
  events: EcosystemEvent[];
}

const EventLog: React.FC<EventLogProps> = ({ events }) => {
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = 0;
  }, [events]);

  const getColor = (type: EventType): string => {
    const map: Record<EventType, string> = {
      birth: '#6bcb8a',
      death: '#f58b8b',
      predation: '#f5b86b',
      reproduction: '#6bcb8a',
      extinction: '#f58b8b',
      invasion: '#6bcb8a',
      boom: '#f5b86b',
      crash: '#f58b8b',
      season_change: '#8ab8f5',
      weather_change: '#8ab8f5',
      reset: '#f5b86b',
      start: '#6bcb8a',
    };
    return map[type] || '#7a9a7a';
  };

  const getEmoji = (type: EventType): string => {
    const map: Record<EventType, string> = {
      birth: '🐣',
      death: '💀',
      predation: '⚔️',
      reproduction: '❤️',
      extinction: '⚠️',
      invasion: '🌿',
      boom: '📈',
      crash: '📉',
      season_change: '🍂',
      weather_change: '🌤️',
      reset: '🔄',
      start: '▶️',
    };
    return map[type] || '📋';
  };

  return (
    <div className="card-log">
      <div className="card-head">
        <span className="card-icon">📋</span>
        <span className="card-title">Журнал</span>
        <span className="log-badge">{events.length}</span>
      </div>
      <div className="log-scroll" ref={logRef}>
        {events.length === 0 ? (
          <div className="log-empty">тишина в лесу...</div>
        ) : (
          events.slice(0, 30).map((e) => (
            <div key={e.id} className="log-entry">
              <span className="log-tick">#{e.tick}</span>
              <span className="log-emoji">{getEmoji(e.type)}</span>
              <span className="log-msg" style={{ color: getColor(e.type) }}>{e.message}</span>
            </div>
          ))
        )}
      </div>

      <style>{`
        .card-log {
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
          margin-bottom: 10px;
        }
        .card-icon { font-size: 20px; }
        .card-title {
          color: #d4edc9;
          font-size: 14px;
          font-weight: 500;
          letter-spacing: 0.5px;
          flex: 1;
        }
        .log-badge {
          background: rgba(107, 203, 138, 0.1);
          color: #6bcb8a;
          font-size: 11px;
          padding: 2px 10px;
          border-radius: 12px;
        }
        .log-scroll {
          max-height: 120px;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 3px;
          padding-right: 4px;
        }
        .log-scroll::-webkit-scrollbar { width: 3px; }
        .log-scroll::-webkit-scrollbar-track { background: rgba(255,255,255,0.02); }
        .log-scroll::-webkit-scrollbar-thumb { background: rgba(107, 203, 138, 0.15); border-radius: 4px; }
        .log-entry {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 4px 8px;
          border-radius: 8px;
          background: rgba(255, 255, 255, 0.02);
          font-size: 12px;
        }
        .log-entry:hover { background: rgba(255, 255, 255, 0.04); }
        .log-tick {
          color: #7a9a7a;
          font-size: 10px;
          min-width: 36px;
        }
        .log-emoji { font-size: 13px; }
        .log-msg { flex: 1; }
        .log-empty {
          color: #7a9a7a;
          text-align: center;
          padding: 20px 0;
          font-size: 13px;
          font-style: italic;
        }
      `}</style>
    </div>
  );
};

export default EventLog;