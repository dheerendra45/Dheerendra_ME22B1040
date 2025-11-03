import { useLiveData } from '@/hooks/useLiveData';
import Header from '@/components/Header';
import PriceChart from '@/components/PriceChart';
import StatsPanel from '@/components/StatsPanel';
import ZScoreChart from '@/components/ZScoreChart';
import SpreadChart from '@/components/SpreadChart';
import CorrelationHeatmap from '@/components/CorrelationHeatmap';
import AlertPanel from '@/components/AlertPanel';
import ExportButton from '@/components/ExportButton';
import { AlertCircle } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

const Dashboard = () => {
  const {
    ticks,
    analytics,
    alerts,
    selectedSymbol,
    setSelectedSymbol,
    loading,
    error,
    wsConnected,
    fetchData
  } = useLiveData();

  const handleTimeframeChange = (timeframe: string) => {
    fetchData(timeframe);
  };

  if (loading && ticks.length === 0) {
    return (
      <div className="min-h-screen bg-background">
        <div className="h-20 bg-card border-b border-border" />
        <div className="max-w-[1400px] mx-auto p-4 md:p-6 space-y-6">
          <Skeleton className="h-32 w-full" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Skeleton className="h-[400px] lg:col-span-2" />
            <Skeleton className="h-[400px]" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header
        selectedSymbol={selectedSymbol}
        onSymbolChange={setSelectedSymbol}
        analytics={analytics}
        wsConnected={wsConnected}
      />

      <main className="max-w-[1400px] mx-auto p-4 md:p-6 space-y-6">
        {error && (
          <div className="bg-warning/10 border border-warning text-warning px-4 py-3 rounded-lg flex items-center gap-2 animate-fade-in">
            <AlertCircle className="h-5 w-5 animate-pulse" />
            <span className="text-sm font-medium">{error}</span>
          </div>
        )}

        {/* Analytics Stats */}
        <StatsPanel analytics={analytics} />

        {/* Main Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Price Chart - 2 columns */}
          <div className="lg:col-span-2">
            <PriceChart data={ticks} onTimeframeChange={handleTimeframeChange} />
          </div>

          {/* Z-Score Chart - 1 column */}
          <div>
            <ZScoreChart data={ticks} analytics={analytics} />
          </div>
        </div>

        {/* Spread Chart and Alert Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <SpreadChart data={ticks} />
          </div>
          <div>
            <AlertPanel alerts={alerts} />
          </div>
        </div>

        {/* Correlation Heatmap */}
        <CorrelationHeatmap analytics={analytics} />

        {/* Footer with Export and Stats */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 p-4 bg-card rounded-lg border border-border animate-fade-up hover:shadow-lg hover:shadow-accent/10 transition-all duration-300" style={{ animationDelay: '500ms' }}>
          <div className="flex flex-wrap items-center gap-4 md:gap-6 text-sm">
            <div className="transition-all duration-300 hover:scale-105">
              <span className="text-muted-foreground">Hedge Ratio:</span>
              <span className="ml-2 font-semibold text-accent tabular-nums">
                {analytics?.hedge_ratio?.toFixed(3) || '--'}
              </span>
            </div>
            <div className="transition-all duration-300 hover:scale-105">
              <span className="text-muted-foreground">Z-Score:</span>
              <span className="ml-2 font-semibold text-accent tabular-nums">
                {analytics?.zscore?.toFixed(2) || '--'}
              </span>
            </div>
            <div className="transition-all duration-300 hover:scale-105">
              <span className="text-muted-foreground">Correlation:</span>
              <span className="ml-2 font-semibold text-accent tabular-nums">
                {analytics?.rolling_correlation?.toFixed(3) || '--'}
              </span>
            </div>
            <div className="transition-all duration-300 hover:scale-105">
              <span className="text-muted-foreground">ADF p-value:</span>
              <span className="ml-2 font-semibold text-accent tabular-nums">
                {analytics?.adf_pvalue?.toFixed(4) || '--'}
              </span>
            </div>
          </div>

          <ExportButton data={ticks} analytics={analytics} symbol={selectedSymbol} />
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
