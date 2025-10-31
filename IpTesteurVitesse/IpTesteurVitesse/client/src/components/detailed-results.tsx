import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { TestProgress, TestConfig } from "@shared/schema";

interface DetailedResultsProps {
  progress: TestProgress;
  config: TestConfig;
}

export function DetailedResults({ progress, config }: DetailedResultsProps) {
  const successRate = progress.totalRequests > 0 
    ? (progress.successfulRequests / progress.totalRequests) * 100 
    : 0;

  const estimatedTotal = config.requestsPerSecond * config.duration;
  const completionPercentage = progress.totalRequests > 0 
    ? (progress.totalRequests / estimatedTotal) * 100 
    : 0;

  return (
    <Card className="p-6" data-testid="panel-detailed-results">
      <h3 className="text-lg font-semibold mb-6 text-foreground">Résultats Détaillés</h3>
      
      <div className="space-y-6">
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-muted-foreground">Progression du Test</span>
            <span className="text-sm font-bold text-foreground">
              {progress.totalRequests} / {estimatedTotal} requêtes
            </span>
          </div>
          <Progress value={Math.min(completionPercentage, 100)} className="h-2" />
          <p className="text-xs text-muted-foreground mt-1">
            {completionPercentage.toFixed(1)}% complété
          </p>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-muted-foreground">Taux de Réussite</span>
            <span className="text-sm font-bold text-foreground">{successRate.toFixed(1)}%</span>
          </div>
          <Progress value={successRate} className="h-2" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-border">
          <div className="space-y-1">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Temps Min
            </p>
            <p className="text-lg font-semibold text-foreground" data-testid="text-min-response">
              {progress.minResponseTime > 0 ? `${progress.minResponseTime.toFixed(0)} ms` : '-'}
            </p>
          </div>

          <div className="space-y-1">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Temps Moyen
            </p>
            <p className="text-lg font-semibold text-foreground" data-testid="text-avg-response">
              {progress.averageResponseTime > 0 ? `${progress.averageResponseTime.toFixed(0)} ms` : '-'}
            </p>
          </div>

          <div className="space-y-1">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Temps Max
            </p>
            <p className="text-lg font-semibold text-foreground" data-testid="text-max-response">
              {progress.maxResponseTime > 0 ? `${progress.maxResponseTime.toFixed(0)} ms` : '-'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-border">
          <div className="space-y-1">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Temps Médian
            </p>
            <p className="text-lg font-semibold text-foreground" data-testid="text-median-response">
              {progress.medianResponseTime > 0 ? `${progress.medianResponseTime.toFixed(0)} ms` : '-'}
            </p>
          </div>

          <div className="space-y-1">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Temps Écoulé
            </p>
            <p className="text-lg font-semibold text-foreground" data-testid="text-elapsed-time">
              {progress.elapsedTime} s
            </p>
          </div>

          <div className="space-y-1">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Statut
            </p>
            <p className="text-lg font-semibold text-foreground" data-testid="text-test-status">
              {progress.isRunning ? (
                <span className="text-primary">En cours...</span>
              ) : progress.totalRequests > 0 ? (
                <span className="text-chart-2">Terminé</span>
              ) : (
                <span className="text-muted-foreground">En attente</span>
              )}
            </p>
          </div>
        </div>

        {config.targetUrl && (
          <div className="pt-4 border-t border-border">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground mb-2">
              Configuration Utilisée
            </p>
            <div className="space-y-1 text-sm text-foreground">
              <p><span className="font-medium">Cible:</span> {config.targetUrl}</p>
              <p><span className="font-medium">Requêtes/s:</span> {config.requestsPerSecond}</p>
              <p><span className="font-medium">Durée:</span> {config.duration} secondes</p>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}
