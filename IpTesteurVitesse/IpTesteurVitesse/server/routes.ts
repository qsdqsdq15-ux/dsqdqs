import type { Express, Response } from "express";
import { createServer, type Server } from "http";
import axios from "axios";
import { testConfigSchema } from "@shared/schema";
import type { TestConfig, RequestResult, TestProgress } from "@shared/schema";

let currentTest: {
  config: TestConfig;
  results: RequestResult[];
  isRunning: boolean;
  intervalId?: NodeJS.Timeout;
  progressIntervalId?: NodeJS.Timeout;
  startTime: number;
  response?: Response;
} | null = null;

export async function registerRoutes(app: Express): Promise<Server> {
  app.post("/api/test/start", async (req, res) => {
    const validation = testConfigSchema.safeParse(req.body);
    
    if (!validation.success) {
      return res.status(400).json({ 
        error: "Configuration invalide", 
        details: validation.error.errors 
      });
    }

    const config = validation.data;

    if (currentTest?.isRunning) {
      return res.status(400).json({ error: "Un test est déjà en cours" });
    }

    let url = config.targetUrl;
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      url = 'http://' + url;
    }

    currentTest = {
      config,
      results: [],
      isRunning: true,
      startTime: Date.now(),
      response: res,
    };

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders();

    const sendProgress = () => {
      if (!currentTest) return;

      const responseTimes = currentTest.results
        .filter(r => r.success)
        .map(r => r.responseTime);

      const sortedTimes = [...responseTimes].sort((a, b) => a - b);
      const median = sortedTimes.length > 0
        ? sortedTimes[Math.floor(sortedTimes.length / 2)]
        : 0;

      const avgResponseTime = responseTimes.length > 0
        ? responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length
        : 0;

      const progress: TestProgress = {
        totalRequests: currentTest.results.length,
        successfulRequests: currentTest.results.filter(r => r.success).length,
        failedRequests: currentTest.results.filter(r => !r.success).length,
        averageResponseTime: avgResponseTime,
        minResponseTime: sortedTimes.length > 0 ? sortedTimes[0] : 0,
        maxResponseTime: sortedTimes.length > 0 ? sortedTimes[sortedTimes.length - 1] : 0,
        medianResponseTime: median,
        recentResults: currentTest.results.slice(-60),
        isRunning: currentTest.isRunning,
        elapsedTime: Math.floor((Date.now() - currentTest.startTime) / 1000),
      };

      console.log('[SSE] Sending progress:', progress.totalRequests, 'requests,', progress.successfulRequests, 'successful');
      res.write(`data: ${JSON.stringify(progress)}\n\n`);
    };

    const makeRequest = async () => {
      if (!currentTest || !currentTest.isRunning) return;

      const startTime = Date.now();
      
      try {
        await axios.get(url, {
          timeout: 10000,
          validateStatus: () => true,
        });
        
        const responseTime = Date.now() - startTime;
        
        currentTest.results.push({
          timestamp: Date.now(),
          responseTime,
          success: true,
        });
        console.log('[REQUEST] Success:', url, 'in', responseTime, 'ms');
      } catch (error: any) {
        const responseTime = Date.now() - startTime;
        
        currentTest.results.push({
          timestamp: Date.now(),
          responseTime,
          success: false,
          error: error.message || 'Erreur inconnue',
        });
        console.log('[REQUEST] Failed:', url, error.message);
      }
    };

    const progressIntervalId = setInterval(() => {
      if (currentTest && currentTest.isRunning) {
        sendProgress();
      }
    }, 500);

    currentTest.progressIntervalId = progressIntervalId;

    const requestInterval = 1000 / config.requestsPerSecond;
    let requestCount = 0;
    const maxRequests = config.requestsPerSecond * config.duration;

    const intervalId = setInterval(async () => {
      if (!currentTest || !currentTest.isRunning || requestCount >= maxRequests) {
        if (currentTest?.progressIntervalId) {
          clearInterval(currentTest.progressIntervalId);
        }
        if (currentTest) {
          currentTest.isRunning = false;
          sendProgress();
        }
        clearInterval(intervalId);
        res.end();
        return;
      }

      makeRequest();
      requestCount++;
    }, requestInterval);

    currentTest.intervalId = intervalId;

    req.on('close', () => {
      if (currentTest?.progressIntervalId) {
        clearInterval(currentTest.progressIntervalId);
      }
      if (currentTest?.intervalId) {
        clearInterval(currentTest.intervalId);
        if (currentTest) {
          currentTest.isRunning = false;
        }
      }
    });
  });

  app.post("/api/test/stop", async (req, res) => {
    if (currentTest) {
      if (currentTest.progressIntervalId) {
        clearInterval(currentTest.progressIntervalId);
      }
      if (currentTest.intervalId) {
        clearInterval(currentTest.intervalId);
      }
      currentTest.isRunning = false;
      
      if (currentTest.response) {
        const responseTimes = currentTest.results
          .filter(r => r.success)
          .map(r => r.responseTime);

        const sortedTimes = [...responseTimes].sort((a, b) => a - b);
        const median = sortedTimes.length > 0
          ? sortedTimes[Math.floor(sortedTimes.length / 2)]
          : 0;

        const avgResponseTime = responseTimes.length > 0
          ? responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length
          : 0;

        const finalProgress: TestProgress = {
          totalRequests: currentTest.results.length,
          successfulRequests: currentTest.results.filter(r => r.success).length,
          failedRequests: currentTest.results.filter(r => !r.success).length,
          averageResponseTime: avgResponseTime,
          minResponseTime: sortedTimes.length > 0 ? sortedTimes[0] : 0,
          maxResponseTime: sortedTimes.length > 0 ? sortedTimes[sortedTimes.length - 1] : 0,
          medianResponseTime: median,
          recentResults: currentTest.results.slice(-60),
          isRunning: false,
          elapsedTime: Math.floor((Date.now() - currentTest.startTime) / 1000),
        };

        currentTest.response.write(`data: ${JSON.stringify(finalProgress)}\n\n`);
        currentTest.response.end();
      }
    }
    
    res.json({ success: true });
  });

  const httpServer = createServer(app);

  return httpServer;
}
