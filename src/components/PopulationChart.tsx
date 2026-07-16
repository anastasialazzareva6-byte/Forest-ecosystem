import React, { useRef, useEffect } from 'react';
import { SPECIES_CONFIG } from '../data/speciesConfig';
import type { SpeciesType } from '../types';

interface PopulationChartProps {
  data: Array<{ tick: number; [key: string]: number }>;
}

const PopulationChart: React.FC<PopulationChartProps> = ({ data }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const pad = { top: 20, right: 20, bottom: 30, left: 40 };
    const chartW = w - pad.left - pad.right;
    const chartH = h - pad.top - pad.bottom;

    ctx.clearRect(0, 0, w, h);

    if (data.length < 2) {
      ctx.fillStyle = '#7a9a7a';
      ctx.font = '14px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('Нет данных для отображения', w / 2, h / 2);
      return;
    }

    // Находим максимум
    let maxVal = 1;
    const species = Object.keys(SPECIES_CONFIG) as SpeciesType[];
    for (const record of data) {
      for (const key of species) {
        if (record[key] > maxVal) maxVal = record[key];
      }
    }
    maxVal = Math.ceil(maxVal / 10) * 10 + 10;

    // Рисуем сетку
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = pad.top + chartH - (i / 4) * chartH;
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(pad.left + chartW, y);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
      ctx.font = '9px Arial';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(Math.round((i / 4) * maxVal).toString(), pad.left - 6, y);
    }

    // Рисуем линии для каждого вида
    const colors = Object.values(SPECIES_CONFIG).map(c => c.color);
    
    for (let s = 0; s < species.length; s++) {
      const speciesId = species[s];
      const color = colors[s];
      
      ctx.beginPath();
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.7;

      let first = true;
      for (let i = 0; i < data.length; i++) {
        const x = pad.left + (i / (data.length - 1)) * chartW;
        const val = data[i][speciesId] || 0;
        const y = pad.top + chartH - (val / maxVal) * chartH;
        
        if (first) {
          ctx.moveTo(x, y);
          first = false;
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // Подписи оси X (каждые 20 шагов)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.font = '8px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    const step = Math.max(1, Math.floor(data.length / 10));
    for (let i = 0; i < data.length; i += step) {
      const x = pad.left + (i / (data.length - 1)) * chartW;
      ctx.fillText(data[i].tick.toString(), x, pad.top + chartH + 4);
    }

    // Легенда
    let legendX = pad.left + 10;
    const legendY = pad.top + 4;
    for (let s = 0; s < species.length; s++) {
      const config = SPECIES_CONFIG[species[s]];
      ctx.fillStyle = config.color;
      ctx.beginPath();
      ctx.arc(legendX + 4, legendY + 4, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.font = '8px Arial';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(config.emoji, legendX + 10, legendY + 4);
      legendX += 26;
    }
  }, [data]);

  return (
    <canvas
      ref={canvasRef}
      width={700}
      height={140}
      style={{
        width: '100%',
        height: 'auto',
        borderRadius: '12px',
        background: 'rgba(20, 40, 30, 0.4)',
        border: '1px solid rgba(80, 180, 80, 0.08)',
      }}
    />
  );
};

export default PopulationChart;