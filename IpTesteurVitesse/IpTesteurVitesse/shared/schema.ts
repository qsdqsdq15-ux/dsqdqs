import { z } from "zod";

export const testConfigSchema = z.object({
  targetUrl: z.string().min(1, "URL or IP address is required"),
  requestsPerSecond: z.number().min(1, "Must be at least 1").max(1000, "Maximum 1000 requests/second"),
  duration: z.number().min(1, "Must be at least 1 second").max(300, "Maximum 300 seconds"),
});

export type TestConfig = z.infer<typeof testConfigSchema>;

export interface RequestResult {
  timestamp: number;
  responseTime: number;
  success: boolean;
  error?: string;
}

export interface TestProgress {
  totalRequests: number;
  successfulRequests: number;
  failedRequests: number;
  averageResponseTime: number;
  minResponseTime: number;
  maxResponseTime: number;
  medianResponseTime: number;
  recentResults: RequestResult[];
  isRunning: boolean;
  elapsedTime: number;
}

export interface TestResult {
  config: TestConfig;
  results: RequestResult[];
  summary: {
    totalRequests: number;
    successfulRequests: number;
    failedRequests: number;
    successRate: number;
    averageResponseTime: number;
    minResponseTime: number;
    maxResponseTime: number;
    medianResponseTime: number;
    startTime: number;
    endTime: number;
    duration: number;
  };
}
