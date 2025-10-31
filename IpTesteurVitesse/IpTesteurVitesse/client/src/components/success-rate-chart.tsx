import { Card } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

interface SuccessRateChartProps {
  successCount: number;
  failureCount: number;
}

export function SuccessRateChart({ successCount, failureCount }: SuccessRateChartProps) {
  const chartData = [
    {
      name: 'Résultats',
      Réussies: successCount,
      Échouées: failureCount,
    },
  ];

  return (
    <Card className="p-6" data-testid="chart-success-rate">
      <h3 className="text-lg font-semibold mb-4 text-foreground">Taux de Réussite</h3>
      <div className="h-64">
        {(successCount > 0 || failureCount > 0) ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
              <XAxis 
                dataKey="name" 
                className="text-muted-foreground text-xs"
              />
              <YAxis 
                className="text-muted-foreground text-xs"
                label={{ value: 'Nombre de requêtes', angle: -90, position: 'insideLeft' }}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '0.375rem',
                }}
                labelStyle={{ color: 'hsl(var(--foreground))' }}
              />
              <Legend />
              <Bar 
                dataKey="Réussies" 
                fill="hsl(var(--chart-2))" 
                radius={[4, 4, 0, 0]}
              />
              <Bar 
                dataKey="Échouées" 
                fill="hsl(var(--destructive))" 
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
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
