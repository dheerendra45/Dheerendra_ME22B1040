import React, { useState } from 'react';
import { ResponsiveContainer, LineChart, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { Card } from '@/components/ui/card';
import { TrendingUp, Plus, Minus } from 'lucide-react';

interface CandleData {
  time?: string;
  timestamp?: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

interface PriceChartProps {
  data: CandleData[];
  onTimeframeChange?: (timeframe: string) => void;
}

const PriceChart = ({ data, onTimeframeChange }: PriceChartProps) => {
  const [candleWidth, setCandleWidth] = useState(7);
  const [candleGap, setCandleGap] = useState(0);
  const [selectedTimeframe, setSelectedTimeframe] = useState('1m');
  
  // Debug logging
  console.log(`🕯️ PriceChart received ${data?.length || 0} candles`);
  if (data && data.length > 0) {
    console.log('🕯️ First candle:', data[0]);
    console.log('🕯️ Last candle:', data[data.length - 1]);
  }

  const handleTimeframeChange = (timeframe: string) => {
    setSelectedTimeframe(timeframe);
    if (onTimeframeChange) {
      onTimeframeChange(timeframe);
    }
  };

  // NO FALLBACK DATA - Only use real live data from backend
  const chartDataRaw = data && data.length > 0 ? data : [];

  if (!chartDataRaw || chartDataRaw.length === 0) {
    return (
      <Card className="p-6 flex items-center justify-center h-[400px]">
        <div className="text-center text-muted-foreground">
          <TrendingUp className="h-12 w-12 mx-auto mb-2 opacity-50" />
          <p>Loading price data...</p>
        </div>
      </Card>
    );
  }

  const formatTime = (candle: CandleData) => {
    try {
      let date: Date;
      if (candle.time) {
        date = new Date(candle.time);
      } else if (candle.timestamp) {
        date = typeof candle.timestamp === 'string' ? new Date(candle.timestamp) : new Date(candle.timestamp * 1000);
      } else {
        return 'N/A';
      }
      // Convert to USA Eastern Time (EST/EDT)
      return date.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit', 
        second: '2-digit',
        timeZone: 'America/New_York',
        hour12: true 
      });
    } catch {
      return 'N/A';
    }
  };

  // Get last 100 candles for better visualization (like Binance)
  const chartData = chartDataRaw.slice(-100).map((candle, index) => {
    // Create stable key based on timestamp for React optimization
    const stableKey = candle.time || (candle.timestamp ? `ts-${candle.timestamp}` : `idx-${index}`);
    
    const normalizedCandle = {
      ...candle,
      index,
      stableKey, // Unique identifier for React key
      displayTime: formatTime(candle),
      isBullish: candle.close >= candle.open,
      bodyHigh: Math.max(candle.open, candle.close),
      bodyLow: Math.min(candle.open, candle.close),
      bodyHeight: Math.abs(candle.close - candle.open) || 0.01,
    };
    
    // Debug log for first few candles
    if (index < 3) {
      console.log(`Candle ${index}:`, {
        open: candle.open,
        high: candle.high, 
        low: candle.low,
        close: candle.close,
        isBullish: normalizedCandle.isBullish,
        time: candle.time
      });
    }
    
    return normalizedCandle;
  });

  const CustomTooltip = ({ active, payload }: any) => {
    if (!active || !payload || !payload.length) return null;
    const candle = payload[0].payload;

    return (
      <div className="bg-slate-900 border border-slate-700 rounded-lg p-3 shadow-lg">
        <p className="text-xs text-slate-400 mb-2">{candle.displayTime} EST</p>
        <div className="space-y-1 text-sm">
          <div className="flex justify-between gap-4">
            <span className="text-slate-400">Open:</span>
            <span className="font-medium text-white">${candle.open.toFixed(2)}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-slate-400">High:</span>
            <span className="font-medium text-emerald-400">${candle.high.toFixed(2)}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-slate-400">Low:</span>
            <span className="font-medium text-red-400">${candle.low.toFixed(2)}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-slate-400">Close:</span>
            <span className={`font-medium ${candle.isBullish ? 'text-emerald-400' : 'text-red-400'}`}>
              ${candle.close.toFixed(2)}
            </span>
          </div>
          <div className="flex justify-between gap-4 pt-1 border-t border-slate-600">
            <span className="text-slate-400">Volume:</span>
            <span className="font-medium text-white">{candle.volume.toFixed(2)}</span>
          </div>
          <div className="pt-1 mt-1 border-t border-slate-600">
            <span className={`text-xs font-semibold ${candle.isBullish ? 'text-emerald-400' : 'text-red-400'}`}>
              {candle.isBullish ? '📈 BULLISH' : '📉 BEARISH'}
            </span>
          </div>
        </div>
      </div>
    );
  };

  // Simple SVG candlestick renderer
  const CandlestickChart = ({ width, height }: { width: number; height: number }) => {
    const margin = { top: 20, right: 30, bottom: 50, left: 70 };
    const chartWidth = width - margin.left - margin.right;
    const chartHeight = height - margin.top - margin.bottom;

    // Calculate price range
    const prices = chartData.flatMap(d => [d.high, d.low]);
    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);
    
    // FIX: Ensure minimum price range to avoid flat charts
    let priceRange = maxPrice - minPrice;
    if (priceRange < minPrice * 0.001) {
      // If price range is less than 0.1%, force a minimum 0.2% range
      const midPrice = (minPrice + maxPrice) / 2;
      priceRange = midPrice * 0.002;
      console.warn(`⚠️ Very small price range detected. Forcing ${priceRange.toFixed(2)} range for visibility.`);
    }

    // Scale functions
    const xScale = (index: number) => (index / (chartData.length - 1)) * chartWidth;
    const yScale = (price: number) => {
      const adjustedMin = ((minPrice + maxPrice) / 2) - (priceRange / 2);
      return chartHeight - ((price - adjustedMin) / priceRange) * chartHeight;
    };

    const barWidth = Math.max(candleWidth, 2);
    const candleSpacing = chartWidth / Math.max(chartData.length, 50); // Ensure minimum spacing

    return (
      <svg width={width} height={height} className="overflow-visible">
        <style>{`
          svg rect, svg line, svg circle {
            transition: y 0.3s ease-out, height 0.3s ease-out, fill 0.2s ease;
          }
        `}</style>
        <g transform={`translate(${margin.left}, ${margin.top})`}>
          {/* Grid lines */}
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(100, 116, 139, 0.2)" strokeWidth="1"/>
            </pattern>
          </defs>
          <rect width={chartWidth} height={chartHeight} fill="url(#grid)" />

          {/* Candlesticks */}
          {chartData.map((candle, index) => {
            const x = xScale(index);
            const highY = yScale(candle.high);
            const lowY = yScale(candle.low);
            const openY = yScale(candle.open);
            const closeY = yScale(candle.close);

            const bodyTop = Math.min(openY, closeY);
            const bodyBottom = Math.max(openY, closeY);
            const bodyHeight = Math.max(bodyBottom - bodyTop, 1);

            const color = candle.isBullish ? '#10b981' : '#ef4444';
            const isLiveCandle = (candle as any).is_live || index === chartData.length - 1;

            return (
              <g key={(candle as any).stableKey || `candle-${index}`}>
                {/* High-Low Wick */}
                <line
                  x1={x}
                  y1={highY}
                  x2={x}
                  y2={lowY}
                  stroke={color}
                  strokeWidth={1}
                  opacity={isLiveCandle ? 0.9 : 1}
                />
                {/* Candle Body */}
                <rect
                  x={x - barWidth / 2}
                  y={bodyTop}
                  width={barWidth}
                  height={bodyHeight}
                  fill={color}
                  stroke={color}
                  strokeWidth={isLiveCandle ? 1.5 : 0.5}
                  opacity={isLiveCandle ? 0.9 : 1}
                />
                {/* LIVE Indicator - Pulsing dot on live candle */}
                {isLiveCandle && (
                  <circle
                    cx={x}
                    cy={bodyTop - 8}
                    r={3}
                    fill="#3b82f6"
                    className="animate-pulse"
                  >
                    <animate
                      attributeName="r"
                      values="3;5;3"
                      dur="1.5s"
                      repeatCount="indefinite"
                    />
                  </circle>
                )}
              </g>
            );
          })}

          {/* Y-axis labels */}
          {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
            const price = minPrice + (maxPrice - minPrice) * ratio;
            const y = chartHeight - ratio * chartHeight;
            return (
              <g key={ratio}>
                <line x1={0} y1={y} x2={-5} y2={y} stroke="#94a3b8" />
                <text x={-10} y={y + 4} textAnchor="end" fontSize="12" fill="#94a3b8">
                  ${price.toFixed(0)}
                </text>
              </g>
            );
          })}

          {/* X-axis labels */}
          {chartData.filter((_, i) => i % Math.ceil(chartData.length / 5) === 0).map((candle, i, filtered) => {
            const originalIndex = chartData.indexOf(candle);
            const x = xScale(originalIndex);
            return (
              <g key={originalIndex}>
                <line x1={x} y1={chartHeight} x2={x} y2={chartHeight + 5} stroke="#94a3b8" />
                <text x={x} y={chartHeight + 20} textAnchor="middle" fontSize="12" fill="#94a3b8">
                  {candle.displayTime}
                </text>
              </g>
            );
          })}
        </g>
      </svg>
    );
  };

  return (
    <Card className="p-4 md:p-6 animate-fade-up transition-all duration-300 hover:shadow-lg hover:shadow-accent/10">
      <div className="mb-4">
        <div className="flex justify-between items-start">
          <div className="flex items-center gap-3">
            <div>
              <h2 className="text-lg font-semibold text-foreground">Price Chart</h2>
              <p className="text-sm text-muted-foreground">OHLC Candlestick (Adjustable)</p>
            </div>
            {/* LIVE Indicator */}
            {chartData.length > 0 && (chartData[chartData.length - 1] as any).is_live && (
              <div className="flex items-center gap-2 bg-blue-500/10 border border-blue-500/30 px-3 py-1 rounded-full animate-pulse">
                <div className="w-2 h-2 bg-blue-500 rounded-full animate-ping"></div>
                <span className="text-xs font-semibold text-blue-400">LIVE</span>
              </div>
            )}
          </div>
          
          <div className="flex flex-col gap-3">
            {/* Timeframe Selection */}
            <div className="flex items-center gap-2 bg-slate-900/50 px-3 py-2 rounded-lg border border-slate-700">
              <label className="text-xs text-slate-400 font-semibold">Timeframe:</label>
              <div className="flex gap-1">
                {['30s', '1m', '5m', '15m', '1h', '4h', '1d'].map((timeframe) => (
                  <button
                    key={timeframe}
                    onClick={() => handleTimeframeChange(timeframe)}
                    className={`px-3 py-1 text-xs font-medium rounded transition-all ${
                      selectedTimeframe === timeframe
                        ? 'bg-accent text-accent-foreground shadow-lg'
                        : 'text-slate-400 hover:text-white hover:bg-slate-700'
                    }`}
                  >
                    {timeframe}
                  </button>
                ))}
              </div>
            </div>

            {/* Candle Size Controls */}
          <div className="flex items-center gap-4 bg-slate-900/50 px-4 py-2 rounded-lg border border-slate-700">
            <div className="flex items-center gap-2">
              <label className="text-xs text-slate-400 font-semibold">Candle Width:</label>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCandleWidth(Math.max(2, candleWidth - 1))}
                  className="p-1 hover:bg-slate-700 rounded transition"
                  title="Decrease candle width"
                >
                  <Minus className="w-4 h-4 text-slate-400" />
                </button>
                <span className="w-6 text-center text-xs font-medium text-white">{candleWidth}px</span>
                <button
                  onClick={() => setCandleWidth(Math.min(15, candleWidth + 1))}
                  className="p-1 hover:bg-slate-700 rounded transition"
                  title="Increase candle width"
                >
                  <Plus className="w-4 h-4 text-slate-400" />
                </button>
              </div>
            </div>

            <div className="w-px h-6 bg-slate-600" />

            <div className="flex items-center gap-2">
              <label className="text-xs text-slate-400 font-semibold">Gap:</label>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCandleGap(Math.max(0, candleGap - 1))}
                  className="p-1 hover:bg-slate-700 rounded transition"
                  title="Decrease candle gap"
                >
                  <Minus className="w-4 h-4 text-slate-400" />
                </button>
                <span className="w-6 text-center text-xs font-medium text-white">{candleGap}px</span>
                <button
                  onClick={() => setCandleGap(Math.min(8, candleGap + 1))}
                  className="p-1 hover:bg-slate-700 rounded transition"
                  title="Increase candle gap"
                >
                  <Plus className="w-4 h-4 text-slate-400" />
                </button>
              </div>
            </div>
          </div>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="mb-3 flex gap-6 text-xs">
        <div className="flex items-center gap-2">
          <div className="w-4 h-6 bg-emerald-500 rounded-sm border border-emerald-600" />
          <span className="text-slate-400">Bullish (Close ≥ Open)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-6 bg-red-500 rounded-sm border border-red-600" />
          <span className="text-slate-400">Bearish (Close &lt; Open)</span>
        </div>
      </div>

      <div className="w-full h-[400px]">
        <CandlestickChart width={800} height={400} />
      </div>
    </Card>
  );
};

// Memoize to prevent unnecessary re-renders when parent re-renders
export default React.memo(PriceChart, (prevProps, nextProps) => {
  // Only re-render if data length changed or last candle changed
  if (prevProps.data.length !== nextProps.data.length) {
    console.log(`🔄 Re-rendering PriceChart: Length changed ${prevProps.data.length} → ${nextProps.data.length}`);
    return false;
  }
  
  if (prevProps.data.length > 0 && nextProps.data.length > 0) {
    const prevLast = prevProps.data[prevProps.data.length - 1];
    const nextLast = nextProps.data[nextProps.data.length - 1];
    
    // Check if last candle's OHLC values changed
    if (
      prevLast.open !== nextLast.open ||
      prevLast.high !== nextLast.high ||
      prevLast.low !== nextLast.low ||
      prevLast.close !== nextLast.close
    ) {
      console.log(`🔄 Re-rendering PriceChart: Last candle updated`, {
        prev: { o: prevLast.open, h: prevLast.high, l: prevLast.low, c: prevLast.close },
        next: { o: nextLast.open, h: nextLast.high, l: nextLast.low, c: nextLast.close }
      });
      return false; // Props changed, re-render
    }
  }
  
  console.log(`⏭️  Skipping PriceChart re-render: No changes detected`);
  return true; // Props same, skip re-render
});
