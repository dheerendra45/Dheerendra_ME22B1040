import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Card } from '@/components/ui/card';
import { TrendingUp } from 'lucide-react';

interface SpreadChartProps {
  data: any[];
}

const SpreadChart = ({ data }: SpreadChartProps) => {
  if (!data || data.length === 0) {
    return (
      <Card className="p-6 flex items-center justify-center h-[300px]">
        <div className="text-center text-muted-foreground">
          <TrendingUp className="h-12 w-12 mx-auto mb-2 opacity-50" />
          <p>Loading spread data...</p>
        </div>
      </Card>
    );
  }

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp * 1000);
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      second: '2-digit',
      timeZone: 'America/New_York',
      hour12: true 
    });
  };

  // Generate spread data (simplified example)
  const spreadData = data.slice(-30).map((tick, index) => ({
    timestamp: tick.timestamp,
    spread: parseFloat((Math.random() * 5 + 1).toFixed(2))
  }));

  const CustomTooltip = ({ active, payload }: any) => {
    if (!active || !payload || !payload.length) return null;

    const data = payload[0].payload;

    return (
      <div className="bg-card border border-border rounded-lg p-3 shadow-lg">
        <p className="text-xs text-muted-foreground mb-2">{formatTime(data.timestamp)}</p>
        <div className="flex justify-between gap-4 text-sm">
          <span className="text-muted-foreground">Spread:</span>
          <span className="font-bold text-accent">${data.spread.toFixed(2)}</span>
        </div>
      </div>
    );
  };

  return (
    <Card className="p-4 md:p-6 animate-fade-up transition-all duration-300 hover:shadow-lg hover:shadow-accent/10" style={{ animationDelay: '300ms' }}>
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-foreground">Spread Analysis</h2>
        <p className="text-sm text-muted-foreground">Price difference between pairs</p>
      </div>
      
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={spreadData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--chart-grid))" opacity={0.3} />
          <XAxis 
            dataKey="timestamp" 
            tickFormatter={formatTime}
            stroke="hsl(var(--chart-text))"
            style={{ fontSize: '12px' }}
            interval="preserveStartEnd"
          />
          <YAxis 
            stroke="hsl(var(--chart-text))"
            style={{ fontSize: '12px' }}
            tickFormatter={(value) => `$${value.toFixed(1)}`}
          />
          <Tooltip content={<CustomTooltip />} />
          <Bar 
            dataKey="spread" 
            fill="hsl(var(--accent))"
            radius={[4, 4, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </Card>
  );
};

export default SpreadChart;
