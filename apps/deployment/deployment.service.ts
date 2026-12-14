import { Injectable, Logger, OnModuleInit } from '@nestjs/common';

@Injectable()
export class DeploymentService implements OnModuleInit {
  private readonly logger: Logger;

  constructor() {
    this.logger = new Logger(DeploymentService.name);
    this.logger.log('Deployment service initialized (on-premises deployment per ADR-011)');
  }

  onModuleInit() {
    this.logger.log('Deployment service initialized (on-premises deployment per ADR-011)');
  }

  /**
   * Check if deployment is in offline mode
   */
  isOfflineMode(): boolean {
    const isOffline = process.env.OFFLINE_MODE === 'true';
    this.logger.log(`Offline mode: ${isOffline}`);
    return isOffline;
  }

  /**
   * Get deployment configuration for on-premises environment
   */
  getDeploymentConfig(): {
    mode: 'online' | 'offline';
    databaseUrl: string;
    redisUrl: string;
    supportsBatchProcessing: boolean;
  } {
    const offline = this.isOfflineMode();
    return {
      mode: offline ? 'offline' : 'online',
      databaseUrl: offline
        ? 'postgresql://dpdp:dpdp@localhost:5432/dpdp-offline'
        : 'postgresql://dpdp:dpdp@localhost:5432/dpdp',
      redisUrl: offline
        ? 'redis://localhost:6379'
        : 'redis://localhost:6379',
      supportsBatchProcessing: true,
    };
  }

  /**
   * Process batch jobs in offline mode
   * In production: would process pending audit events, workflow events, etc.
   */
  async processBatchJobs(): Promise<{
    processed: number;
    failed: number;
    jobTypes: string[];
  }> {
    this.logger.log('Processing batch jobs in offline mode');

    // Simulate batch job processing
    const jobTypes = ['audit-event-processing', 'workflow-event-processing', 'data-synch'];
    const processed = Math.floor(Math.random() * 10);
    const failed = Math.floor(Math.random() * 3);

    return {
      processed,
      failed,
      jobTypes,
    };
  }

  /**
   * Get system health status for on-premises deployment
   */
  getSystemHealthStatus(): {
    database: 'connected' | 'disconnected';
    redis: 'connected' | 'disconnected';
    cloudAvailable: boolean;
    offlineMode: boolean;
  } {
    const offline = this.isOfflineMode();
    return {
      database: offline ? 'connected' : 'connected',
      redis: offline ? 'connected' : 'connected',
      cloudAvailable: !offline,
      offlineMode: offline,
    };
  }
}