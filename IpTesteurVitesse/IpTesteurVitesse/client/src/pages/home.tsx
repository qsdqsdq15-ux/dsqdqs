import { useState, useEffect, useRef } from "react";
import { Activity, Play, StopCircle, RotateCcw } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { StatsCard } from "@/components/stats-card";
import { LatencyChart } from "@/components/latency-chart";
import { SuccessRateChart } from "@/components/success-rate-chart";
import { DetailedResults } from "@/components/detailed-results";
import type { TestConfig, TestProgress, RequestResult } from "@shared/schema";

export default function Home() {
  const { toast } = useToast();
  const [config, setConfig] = useState<TestConfig>({
    targetUrl: "",
    requestsPerSecond: 10,
    duration: 30,
  });
  
  const [isRunning, setIsRunning] = useState(false);
  const [progress, setProgress] = useState<TestProgress>({
    totalRequests: 0,
    successfulRequests: 0,
    failedRequests: 0,
    averageResponseTime: 0,
    minResponseTime: 0,
    maxResponseTime: 0,
    medianResponseTime: 0,
    recentResults: [],
    isRunning: false,
    elapsedTime: 0,
  });

  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number>(0);

  const handleInputChange = (field: keyof TestConfig, value: string | number) => {
    setConfig(prev => ({ ...prev, [field]: value }));
  };

  const validateConfig = (): boolean => {
    if (!config.targetUrl.trim()) {
      toast({
        title: "Erreur de configuration",
        description: "Veuillez entrer une URL ou une adresse IP valide",
        variant: "destructive",
      });
      return false;
    }

    if (config.requestsPerSecond < 1 || config.requestsPerSecond > 1000) {
      toast({
        title: "Erreur de configuration",
        description: "Le nombre de requêtes par seconde doit être entre 1 et 1000",
        variant: "destructive",
      });
      return false;
    }

    if (config.duration < 1 || config.duration > 300) {
      toast({
        title: "Erreur de configuration",
        description: "La durée doit être entre 1 et 300 secondes",
        variant: "destructive",
      });
      return false;
    }

    return true;
  };

  const startTest = async () => {
    if (!validateConfig()) return;

    setIsRunning(true);
    startTimeRef.current = Date.now();
    
    setProgress({
      totalRequests: 0,
      successfulRequests: 0,
      failedRequests: 0,
      averageResponseTime: 0,
      minResponseTime: 0,
      maxResponseTime: 0,
      medianResponseTime: 0,
      recentResults: [],
      isRunning: true,
      elapsedTime: 0,
    });

    toast({
      title: "Test démarré",
      description: `Test en cours vers ${config.targetUrl}`,
    });

    try {
      console.log('[FRONTEND] Starting test with config:', config);
      const response = await fetch('/api/test/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
      });

      console.log('[FRONTEND] Response status:', response.status, response.statusText);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('[FRONTEND] Error response:', errorText);
        throw new Error('Échec du démarrage du test');
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) {
        throw new Error('Impossible de lire la réponse');
      }

      console.log('[FRONTEND] Starting to read SSE stream...');

      while (true) {
        const { done, value } = await reader.read();
        
        console.log('[FRONTEND] Received chunk, done:', done, 'value length:', value?.length);
        
        if (done) {
          console.log('[FRONTEND] Stream ended');
          break;
        }
        
        const chunk = decoder.decode(value);
        console.log('[FRONTEND] Decoded chunk:', chunk.substring(0, 200));
        const lines = chunk.split('\n').filter(line => line.trim());
        
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6));
              console.log('[FRONTEND] Parsed progress data:', data.totalRequests, 'requests');
              setProgress(data);
              
              if (!data.isRunning) {
                setIsRunning(false);
                toast({
                  title: "Test terminé",
                  description: `${data.totalRequests} requêtes envoyées avec un taux de réussite de ${((data.successfulRequests / data.totalRequests) * 100).toFixed(1)}%`,
                });
              }
            } catch (e) {
              console.error('Erreur de parsing:', e, 'ligne:', line);
            }
          }
        }
      }
    } catch (error) {
      console.error('Erreur:', error);
      toast({
        title: "Erreur",
        description: "Une erreur est survenue pendant le test",
        variant: "destructive",
      });
      setIsRunning(false);
      setProgress(prev => ({ ...prev, isRunning: false }));
    }
  };

  const stopTest = async () => {
    try {
      await fetch('/api/test/stop', { method: 'POST' });
      setIsRunning(false);
      toast({
        title: "Test arrêté",
        description: "Le test a été arrêté manuellement",
      });
    } catch (error) {
      console.error('Erreur lors de l\'arrêt:', error);
    }
  };

  const resetTest = () => {
    setProgress({
      totalRequests: 0,
      successfulRequests: 0,
      failedRequests: 0,
      averageResponseTime: 0,
      minResponseTime: 0,
      maxResponseTime: 0,
      medianResponseTime: 0,
      recentResults: [],
      isRunning: false,
      elapsedTime: 0,
    });
    
    toast({
      title: "Réinitialisation",
      description: "Les résultats ont été réinitialisés",
    });
  };

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setProgress(prev => ({
          ...prev,
          elapsedTime: Math.floor((Date.now() - startTimeRef.current) / 1000),
        }));
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning]);

  const successRate = progress.totalRequests > 0 
    ? (progress.successfulRequests / progress.totalRequests) * 100 
    : 0;

  const failureRate = progress.totalRequests > 0 
    ? (progress.failedRequests / progress.totalRequests) * 100 
    : 0;

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-8">
        <header className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Activity className="w-10 h-10 text-primary" />
            <h1 className="text-3xl font-bold text-foreground">Test de Connexion Réseau</h1>
          </div>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Testez votre connexion réseau avec des requêtes HTTP configurables et analysez les performances en temps réel
          </p>
        </header>

        <Card className="p-6 md:p-8 mb-8">
          <h2 className="text-xl font-semibold mb-6 text-foreground">Configuration du Test</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <div className="space-y-2">
              <Label htmlFor="targetUrl" className="text-sm font-medium uppercase tracking-wide text-muted-foreground">
                URL ou Adresse IP Cible
              </Label>
              <Input
                id="targetUrl"
                type="text"
                placeholder="https://example.com ou 192.168.1.1"
                value={config.targetUrl}
                onChange={(e) => handleInputChange('targetUrl', e.target.value)}
                disabled={isRunning}
                className="text-base"
                data-testid="input-target-url"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="requestsPerSecond" className="text-sm font-medium uppercase tracking-wide text-muted-foreground">
                Requêtes par Seconde
              </Label>
              <Input
                id="requestsPerSecond"
                type="number"
                min="1"
                max="1000"
                placeholder="10"
                value={config.requestsPerSecond}
                onChange={(e) => handleInputChange('requestsPerSecond', parseInt(e.target.value) || 1)}
                disabled={isRunning}
                className="text-base"
                data-testid="input-requests-per-second"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="duration" className="text-sm font-medium uppercase tracking-wide text-muted-foreground">
                Durée (secondes)
              </Label>
              <Input
                id="duration"
                type="number"
                min="1"
                max="300"
                placeholder="30"
                value={config.duration}
                onChange={(e) => handleInputChange('duration', parseInt(e.target.value) || 1)}
                disabled={isRunning}
                className="text-base"
                data-testid="input-duration"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4">
            {!isRunning ? (
              <Button
                onClick={startTest}
                size="lg"
                className="px-8"
                data-testid="button-start-test"
              >
                <Play className="w-4 h-4 mr-2" />
                Démarrer le Test
              </Button>
            ) : (
              <Button
                onClick={stopTest}
                size="lg"
                variant="destructive"
                className="px-8"
                data-testid="button-stop-test"
              >
                <StopCircle className="w-4 h-4 mr-2" />
                Arrêter le Test
              </Button>
            )}
            
            <Button
              onClick={resetTest}
              size="lg"
              variant="outline"
              disabled={isRunning}
              data-testid="button-reset-test"
            >
              <RotateCcw className="w-4 h-4 mr-2" />
              Réinitialiser
            </Button>
          </div>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatsCard
            title="Requêtes Envoyées"
            value={progress.totalRequests}
            icon="send"
            data-testid="card-total-requests"
          />
          <StatsCard
            title="Requêtes Réussies"
            value={progress.successfulRequests}
            subtitle={`${successRate.toFixed(1)}% de réussite`}
            icon="success"
            data-testid="card-successful-requests"
          />
          <StatsCard
            title="Requêtes Échouées"
            value={progress.failedRequests}
            subtitle={`${failureRate.toFixed(1)}% d'échec`}
            icon="error"
            data-testid="card-failed-requests"
          />
          <StatsCard
            title="Temps de Réponse Moyen"
            value={`${progress.averageResponseTime.toFixed(0)} ms`}
            icon="time"
            data-testid="card-avg-response-time"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <LatencyChart data={progress.recentResults} />
          <SuccessRateChart 
            successCount={progress.successfulRequests}
            failureCount={progress.failedRequests}
          />
        </div>

        <DetailedResults progress={progress} config={config} />
      </div>
    </div>
  );
}
