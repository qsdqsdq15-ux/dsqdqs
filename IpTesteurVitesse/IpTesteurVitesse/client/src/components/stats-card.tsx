import { Send, CheckCircle, XCircle, Clock } from "lucide-react";
import { Card } from "@/components/ui/card";

interface StatsCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: "send" | "success" | "error" | "time";
  "data-testid"?: string;
}

export function StatsCard({ title, value, subtitle, icon, "data-testid": testId }: StatsCardProps) {
  const icons = {
    send: Send,
    success: CheckCircle,
    error: XCircle,
    time: Clock,
  };

  const iconColors = {
    send: "text-primary",
    success: "text-chart-2",
    error: "text-destructive",
    time: "text-chart-4",
  };

  const Icon = icons[icon];
  const iconColor = iconColors[icon];

  return (
    <Card className="p-6 hover-elevate transition-all" data-testid={testId}>
      <div className="flex items-start justify-between mb-4">
        <div className={`p-3 rounded-lg bg-muted ${iconColor}`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
      
      <div className="space-y-1">
        <p className="text-sm font-medium uppercase tracking-wide text-muted-foreground">
          {title}
        </p>
        <p className="text-4xl font-bold text-foreground" data-testid={`${testId}-value`}>
          {value}
        </p>
        {subtitle && (
          <p className="text-sm text-muted-foreground" data-testid={`${testId}-subtitle`}>
            {subtitle}
          </p>
        )}
      </div>
    </Card>
  );
}
