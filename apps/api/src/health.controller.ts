import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import { DatabaseService } from './shared/database/database.service';

@Controller()
export class HealthController {
  constructor(private readonly databaseService: DatabaseService) {}

  @Get()
  status() {
    return {
      status: 'ok',
      service: 'global-minds-dpdp-api',
    };
  }

  @Get('health')
  health() {
    return { status: 'ok' };
  }

  @Get('ready')
  async ready() {
    try {
      await this.databaseService.ensureInitialized();
      await this.databaseService.getDataSource().query('SELECT 1');
      return { status: 'ready', database: 'connected' };
    } catch (error) {
      throw new ServiceUnavailableException({
        status: 'not-ready',
        database: 'disconnected',
      });
    }
  }
}
