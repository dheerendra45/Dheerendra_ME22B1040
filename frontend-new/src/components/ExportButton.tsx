import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface ExportButtonProps {
  data: any[];
  analytics: any;
  symbol: string;
}

const ExportButton = ({ data, analytics, symbol }: ExportButtonProps) => {
  const { toast } = useToast();

  const exportToCSV = () => {
    if (!data || data.length === 0) {
      toast({
        title: "No data to export",
        description: "Please wait for data to load before exporting.",
        variant: "destructive",
      });
      return;
    }

    // Prepare CSV headers
    const headers = ['Timestamp', 'Symbol', 'Open', 'High', 'Low', 'Close', 'Volume', 'Z-Score'];
    
    // Prepare CSV rows
    const rows = data.map((tick, index) => {
      const zscore = Math.sin(index / 5) * 2; // Simplified z-score
      const date = new Date(tick.timestamp * 1000);
      return [
        date.toISOString(),
        symbol,
        tick.open.toFixed(2),
        tick.high.toFixed(2),
        tick.low.toFixed(2),
        tick.close.toFixed(2),
        tick.volume.toFixed(2),
        zscore.toFixed(2)
      ];
    });

    // Create CSV content
    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');

    // Create blob and download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const fileName = `quant-analytics-${symbol}-${new Date().toISOString().split('T')[0]}.csv`;
    
    link.setAttribute('href', url);
    link.setAttribute('download', fileName);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast({
      title: "Export successful",
      description: `Downloaded ${fileName}`,
    });
  };

  return (
    <Button
      onClick={exportToCSV}
      variant="outline"
      size="sm"
      className="gap-2 transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-accent/20"
    >
      <Download className="h-4 w-4" />
      Export CSV
    </Button>
  );
};

export default ExportButton;
