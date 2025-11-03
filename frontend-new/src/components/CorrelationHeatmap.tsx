import { Card } from '@/components/ui/card';
import { Activity, TrendingUp, TrendingDown } from 'lucide-react';

interface CorrelationHeatmapProps {
  analytics: any;
}

const CorrelationHeatmap = ({ analytics }: CorrelationHeatmapProps) => {
  const pairs = ['BTCUSDT', 'ETHUSDT'];
  
  // USE REAL CORRELATION FROM BACKEND - NO MOCK DATA!
  const realCorrelation = analytics?.rolling_correlation || 0;

  // Real correlation matrix - NO random generation
  const matrix = [
    [1.0, realCorrelation],        // BTC vs BTC (1.0), BTC vs ETH (real data)
    [realCorrelation, 1.0]         // ETH vs BTC (real data), ETH vs ETH (1.0)
  ];

  const getColor = (value: number) => {
    // Enhanced color scale with more vibrant colors
    if (value >= 0.8) {
      return '#059669'; // Strong positive - dark green
    } else if (value >= 0.6) {
      return '#10b981'; // Moderate positive - green
    } else if (value >= 0.4) {
      return '#34d399'; // Light positive - light green
    } else if (value >= 0.2) {
      return '#a7f3d0'; // Very light positive
    } else if (value >= -0.2) {
      return '#f3f4f6'; // Neutral - light gray
    } else if (value >= -0.4) {
      return '#fca5a5'; // Very light negative
    } else if (value >= -0.6) {
      return '#f87171'; // Light negative - light red
    } else if (value >= -0.8) {
      return '#ef4444'; // Moderate negative - red
    } else {
      return '#dc2626'; // Strong negative - dark red
    }
  };

  const getTextColor = (value: number) => {
    return Math.abs(value) > 0.6 ? '#ffffff' : '#1f2937';
  };

  const getCorrelationStrength = (value: number) => {
    if (value === 1.0) return 'Perfect';
    if (value >= 0.8) return 'Very Strong';
    if (value >= 0.6) return 'Strong';
    if (value >= 0.4) return 'Moderate';
    if (value >= 0.2) return 'Weak';
    if (value >= -0.2) return 'No Correlation';
    if (value >= -0.4) return 'Weak Negative';
    if (value >= -0.6) return 'Moderate Negative';
    if (value >= -0.8) return 'Strong Negative';
    return 'Very Strong Negative';
  };

  return (
    <Card className="p-4 md:p-6 animate-fade-up transition-all duration-300 hover:shadow-lg hover:shadow-accent/10" style={{ animationDelay: '400ms' }}>
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
          <Activity className="h-5 w-5 text-blue-600" />
          Correlation Heatmap
        </h2>
        <p className="text-sm text-muted-foreground">Price correlation matrix between trading pairs</p>
      </div>

      <div className="mb-6">
        <div className="grid grid-cols-2 gap-4">
          {pairs.map((pair1, i) => (
            <div key={pair1} className="flex flex-col gap-2">
              {pairs.map((pair2, j) => {
                const value = matrix[i][j];
                const isDiagonal = i === j;
                
                return (
                  <div
                    key={`${pair1}-${pair2}`}
                    className="relative group"
                  >
                    <div
                      className="rounded-lg p-4 transition-all duration-300 hover:scale-105 cursor-pointer border-2 border-transparent hover:border-gray-300 shadow-sm"
                      style={{ 
                        backgroundColor: getColor(value),
                        color: getTextColor(value)
                      }}
                    >
                      <div className="flex items-center justify-between">
                        <div className="text-xs font-medium opacity-90">
                          {pair1} × {pair2}
                        </div>
                        <div className="flex items-center gap-1">
                          {value > 0.5 ? (
                            <TrendingUp className="w-3 h-3" />
                          ) : value < -0.5 ? (
                            <TrendingDown className="w-3 h-3" />
                          ) : (
                            <Activity className="w-3 h-3" />
                          )}
                        </div>
                      </div>
                      
                      <div className="mt-2">
                        <div className="text-2xl font-bold tabular-nums">
                          {value.toFixed(3)}
                        </div>
                        <div className="text-xs opacity-80 mt-1">
                          {getCorrelationStrength(value)}
                        </div>
                      </div>
                      
                      {isDiagonal && (
                        <div className="absolute top-1 right-1">
                          <div className="w-2 h-2 bg-current rounded-full opacity-60"></div>
                        </div>
                      )}
                    </div>

                    {/* Tooltip on hover */}
                    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-10 whitespace-nowrap">
                      <div className="text-center">
                        <div className="font-semibold">{pair1} vs {pair2}</div>
                        <div>Correlation: {value.toFixed(3)}</div>
                        <div className="text-gray-300">{getCorrelationStrength(value)}</div>
                      </div>
                      <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-gray-900"></div>
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="mt-6 p-4 bg-gray-50 rounded-lg">
        <h3 className="text-sm font-semibold text-gray-700 mb-3">Correlation Strength Scale</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded" style={{ backgroundColor: '#dc2626' }}></div>
            <span>Strong Negative</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded" style={{ backgroundColor: '#f87171' }}></div>
            <span>Weak Negative</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded" style={{ backgroundColor: '#f3f4f6' }}></div>
            <span>No Correlation</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded" style={{ backgroundColor: '#34d399' }}></div>
            <span>Weak Positive</span>
          </div>
        </div>
        <div className="mt-2 grid grid-cols-2 md:grid-cols-2 gap-3 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded" style={{ backgroundColor: '#10b981' }}></div>
            <span>Strong Positive</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded" style={{ backgroundColor: '#059669' }}></div>
            <span>Very Strong Positive</span>
          </div>
        </div>
      </div>

      {/* Current correlation summary */}
      <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm font-medium text-blue-900">Current Correlation</div>
            <div className="text-xs text-blue-700">BTCUSDT × ETHUSDT</div>
          </div>
          <div className="text-right">
            <div className="text-lg font-bold text-blue-900">{realCorrelation.toFixed(3)}</div>
            <div className="text-xs text-blue-700">{getCorrelationStrength(realCorrelation)}</div>
          </div>
        </div>
      </div>
    </Card>
  );
};

export default CorrelationHeatmap;
