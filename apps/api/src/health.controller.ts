import { Controller, Get } from '@nestjs/common';

@Controller()
export class HealthController {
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
}
