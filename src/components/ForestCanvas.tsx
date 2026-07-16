import React, { useRef, useEffect } from 'react';
import { Forest } from '../simulation/Forest';
import { SPECIES_CONFIG } from '../data/speciesConfig';
import type { IOrganism, WeatherData } from '../types';

interface ForestCanvasProps {
  forest: Forest;
  weather: WeatherData;
  width?: number;
  height?: number;
}

const ForestCanvas: React.FC<ForestCanvasProps> = ({ 
  forest, 
  weather, 
  width = 700, 
  height = 450 
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const draw = () => {
      const organisms = forest.organisms.filter(o => o.alive);
      
      ctx.clearRect(0, 0, width, height);
      drawBackground(ctx, width, height, weather);

      // Сортируем по размеру
      const sorted = [...organisms].sort((a, b) => a.size - b.size);
      
      for (const org of sorted) {
        drawOrganism(ctx, org);
      }

      drawWeatherEffects(ctx, width, height, weather);

      animationRef.current = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [forest, weather, width, height]);

  const drawBackground = (ctx: CanvasRenderingContext2D, w: number, h: number, weather: WeatherData) => {
    const skyBrightness = 120 + (weather.sunlight / 100) * 135;
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, `rgb(40, ${skyBrightness - 50}, 80)`);
    grad.addColorStop(0.3, `rgb(50, ${skyBrightness - 20}, 100)`);
    grad.addColorStop(0.7, `rgb(34, 80, 34)`);
    grad.addColorStop(1, `rgb(20, 50, 20)`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    if (weather.sunlight > 20) {
      const sunRadius = 25 + (weather.sunlight / 100) * 35;
      const grad2 = ctx.createRadialGradient(w - 80, 50, 5, w - 80, 50, sunRadius);
      grad2.addColorStop(0, `rgba(255, 235, 150, ${0.3 + weather.sunlight / 250})`);
      grad2.addColorStop(1, 'rgba(255, 235, 150, 0)');
      ctx.fillStyle = grad2;
      ctx.beginPath();
      ctx.arc(w - 80, 50, sunRadius, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  const drawWeatherEffects = (ctx: CanvasRenderingContext2D, w: number, h: number, weather: WeatherData) => {
    if (weather.rainfall > 5) {
      const count = Math.floor(weather.rainfall * 0.4);
      ctx.strokeStyle = 'rgba(180, 210, 255, 0.2)';
      ctx.lineWidth = 1;
      for (let i = 0; i < count; i++) {
        const x = Math.random() * w;
        const y = Math.random() * h;
        const len = 8 + Math.random() * 12;
        const angle = 0.15 + (weather.wind / 400);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + Math.sin(angle) * len, y + Math.cos(angle) * len);
        ctx.stroke();
      }
    }
  };

  const drawOrganism = (ctx: CanvasRenderingContext2D, org: IOrganism) => {
    const config = SPECIES_CONFIG[org.speciesId];
    const energyLevel = org.getEnergyLevel();
    const alpha = 0.3 + energyLevel * 0.7;
    const size = org.size * (0.7 + energyLevel * 0.4);
    
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(org.x, org.y);

    if (org.speed > 0) {
      const angle = Math.atan2(org.vy, org.vx);
      ctx.rotate(angle);
    }

    ctx.shadowColor = config.color;
    ctx.shadowBlur = 8;

    ctx.fillStyle = config.color;
    ctx.beginPath();
    ctx.arc(0, 0, size, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.font = `${size * 1.1}px Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(config.emoji, 0, 1);

    ctx.restore();
  };

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      style={{
        borderRadius: '16px',
        border: '2px solid rgba(60, 120, 60, 0.3)',
        boxShadow: '0 8px 40px rgba(0, 0, 0, 0.5)',
        width: '100%',
        height: 'auto',
        display: 'block',
        background: '#1a2a1a',
      }}
    />
  );
};

export default ForestCanvas;