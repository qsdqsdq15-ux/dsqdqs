import { Card } from "@/components/ui/card";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import type { RequestResult } from "@shared/schema";

interface LatencyChartProps {
  data: RequestResult[];
}

export function LatencyChart({ data }: LatencyChartProps) {
  const chartData = data.slice(-60).map((result, index) => ({
    time: index,
    latency: result.responseTime,
  }));

  return (
    <Card className="p-6" data-testid="chart-latency">
      <h3 className="text-lg font-semibold mb-4 text-foreground">Latence en Temps Réel</h3>
      <div className="h-64">
        {chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
              <XAxis 
                dataKey="time" 
                label={{ value: 'Temps (requêtes)', position: 'insideBottom', offset: -5 }}
                className="text-muted-foreground text-xs"
              />
              <YAxis 
                label={{ value: 'Latence (ms)', angle: -90, position: 'insideLeft' }}
                className="text-muted-foreground text-xs"
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '0.375rem',
                }}
                labelStyle={{ color: 'hsl(var(--foreground))' }}
              />
              <Line 
                type="monotone" 
                dataKey="latency" 
                stroke="hsl(var(--chart-1))" 
                strokeWidth={2}
                dot={false}
                name="Latence (ms)"
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-full flex items-center justify-center">
            <p className="text-muted-foreground text-sm">Aucune donnée disponible</p>
          </div>
        )}
      </div>
    </Card>
  );
}
