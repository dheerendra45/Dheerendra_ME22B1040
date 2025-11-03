import { TrendingUp, TrendingDown, Activity } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface HeaderProps {
  selectedSymbol: string;
  onSymbolChange: (symbol: string) => void;
  analytics: any;
  wsConnected: boolean;
}

const Header = ({ selectedSymbol, onSymbolChange, analytics, wsConnected }: HeaderProps) => {
  const latestPrice = analytics?.latest_price || 0;
  // Use real 24h data from Binance if available, otherwise fallback to analytics calculation
  const priceChange = analytics?.price_change || 0;
  const priceChangePercent = analytics?.price_change_percent?.toFixed(2) || '0.00';
  const isPositive = priceChange >= 0;

  return (
    <header className="bg-card border-b border-border px-4 py-3 md:px-6 backdrop-blur-sm bg-card/95 sticky top-0 z-50 animate-fade-in">
      <div className="max-w-[1400px] mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <Activity className="h-6 w-6 text-accent" />
            <h1 className="text-xl font-bold text-foreground">Quant Analytics</h1>
          </div>
          
          <Select value={selectedSymbol} onValueChange={onSymbolChange}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Select pair" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="BTCUSDT">BTCUSDT</SelectItem>
              <SelectItem value="ETHUSDT">ETHUSDT</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-6 flex-wrap">
          <div className="flex items-baseline gap-2 transition-all duration-300">
            <span className="text-2xl md:text-3xl font-bold text-foreground tabular-nums">
              ${latestPrice.toFixed(2)}
            </span>
            <div className={`flex items-center gap-1 transition-colors duration-300 ${isPositive ? 'text-success' : 'text-danger'}`}>
              {isPositive ? <TrendingUp className="h-4 w-4 animate-pulse" /> : <TrendingDown className="h-4 w-4 animate-pulse" />}
              <span className="text-sm font-medium tabular-nums">{isPositive ? '+' : ''}{priceChangePercent}%</span>
            </div>
          </div>

          <div className="flex gap-4 text-sm">
            <div>
              <span className="text-muted-foreground">24h High:</span>
              <span className="ml-2 font-medium text-foreground">${analytics?.max_price?.toFixed(2) || '0.00'}</span>
            </div>
            <div>
              <span className="text-muted-foreground">24h Low:</span>
              <span className="ml-2 font-medium text-foreground">${analytics?.min_price?.toFixed(2) || '0.00'}</span>
            </div>
            <div>
              <span className="text-muted-foreground">Volume:</span>
              <span className="ml-2 font-medium text-foreground">{analytics?.total_volume?.toFixed(2) || '0.00'}</span>
            </div>
          </div>

          <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium transition-all duration-300 ${
            wsConnected ? 'bg-success/20 text-success border border-success/30 animate-glow' : 'bg-warning/20 text-warning border border-warning/30'
          }`}>
            <div className={`h-2 w-2 rounded-full ${wsConnected ? 'bg-success' : 'bg-warning'} animate-pulse`} />
            {wsConnected ? 'Live' : 'Reconnecting'}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
