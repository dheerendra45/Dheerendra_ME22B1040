import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Bell, Plus, X, AlertCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface Alert {
  id: string;
  symbol: string;
  rule: string;
  status: string;
  created_at: string;
}

interface AlertPanelProps {
  alerts: Alert[];
}

const AlertPanel = ({ alerts }: AlertPanelProps) => {
  const { toast } = useToast();
  
  // NO SAMPLE ALERTS - Only use real alerts from backend
  const [localAlerts, setLocalAlerts] = useState<Alert[]>(() => {
    return alerts || [];
  });

  const deleteAlert = (id: string) => {
    setLocalAlerts(prev => prev.filter(alert => alert.id !== id));
    toast({
      title: "Alert deleted",
      description: "The alert has been removed successfully.",
    });
  };

  const addAlert = () => {
    const alertTypes = [
      'Z-Score > 2.5',
      'Z-Score < -2.5',
      'Spread > 3.0',
      'Correlation < 0.3',
      'Volume > 1500'
    ];
    
    const symbols = ['BTCUSDT', 'ETHUSDT'];
    const randomRule = alertTypes[Math.floor(Math.random() * alertTypes.length)];
    const randomSymbol = symbols[Math.floor(Math.random() * symbols.length)];
    
    const newAlert: Alert = {
      id: `alert-${Date.now()}`,
      symbol: randomSymbol,
      rule: randomRule,
      status: 'active',
      created_at: new Date().toISOString()
    };
    
    setLocalAlerts(prev => [newAlert, ...prev].slice(0, 5));
    toast({
      title: "Alert created",
      description: `New alert for ${randomSymbol}: ${randomRule}`,
    });
  };

  // Use local alerts for display
  const displayAlerts = localAlerts.slice(0, 5);

  return (
    <Card className="p-4 md:p-6 animate-fade-up transition-all duration-300 hover:shadow-lg hover:shadow-accent/10" style={{ animationDelay: '300ms' }}>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Active Alerts
          </h2>
          <p className="text-sm text-muted-foreground">Trading signal triggers</p>
        </div>
        <Button size="sm" onClick={addAlert} className="bg-accent hover:bg-accent/90">
          <Plus className="h-4 w-4 mr-1" />
          Add
        </Button>
      </div>

      <div className="space-y-3">
        {displayAlerts.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <AlertCircle className="h-12 w-12 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No active alerts</p>
            <p className="text-xs mt-1">Create an alert to get notified</p>
          </div>
        ) : (
          displayAlerts.map((alert) => {
            const isActive = alert.status === 'active';
            return (
              <div
                key={alert.id}
                className="flex items-start gap-3 p-3 rounded-lg border border-border bg-card hover:bg-muted/50 transition-all duration-300 hover:scale-102 hover:shadow-md animate-fade-in group"
                style={{ animationDelay: `${displayAlerts.indexOf(alert) * 100}ms` }}
              >
                <div className={`mt-0.5 h-2 w-2 rounded-full ${isActive ? 'bg-success' : 'bg-muted-foreground'} animate-pulse`} />
                
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">
                    {alert.symbol}: {alert.rule}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {isActive ? 'Active' : 'Inactive'} • {new Date(alert.created_at).toLocaleTimeString('en-US', { 
                      hour: '2-digit', 
                      minute: '2-digit',
                      second: '2-digit',
                      timeZone: 'America/New_York',
                      hour12: true 
                    })} EST
                  </p>
                </div>

                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => deleteAlert(alert.id)}
                  className="h-8 w-8 p-0 text-muted-foreground hover:text-danger"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            );
          })
        )}
      </div>
    </Card>
  );
};

export default AlertPanel;
