import { Injectable, OnModuleInit } from '@nestjs/common';
import { DataSource, QueryRunner } from 'typeorm';

@Injectable()
export class DatabaseService extends DataSource implements OnModuleInit {
  async onModuleInit(): Promise<void> {
    // DataSource initialization is handled automatically
  }

  async createTenantQueryRunner(tenantId: string): Promise<QueryRunner> {
    const queryRunner = this.createQueryRunner();
    await queryRunner.connect();
    if (tenantId) {
      await queryRunner.query(`SET LOCAL app.current_tenant_id = '${tenantId}'`);
    }
    return queryRunner;
  }

  async withTenant<T>(tenantId: string, fn: (qr: QueryRunner) => Promise<T>): Promise<T> {
    const queryRunner = await this.createTenantQueryRunner(tenantId);
    try {
      return await fn(queryRunner);
    } finally {
      await queryRunner.release();
    }
  }
}