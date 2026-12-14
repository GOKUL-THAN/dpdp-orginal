import { OnModuleInit, Injectable, Logger } from '@nestjs/common';
import { DataSource, QueryRunner } from 'typeorm';

@Injectable()
export class DatabaseService implements OnModuleInit {
  private readonly dataSource: DataSource;
  private readonly logger = new Logger(DatabaseService.name);

  constructor() {
    const databaseUrl = process.env.DATABASE_URL;
    this.dataSource = databaseUrl
      ? new DataSource({
          type: 'postgres',
          url: databaseUrl,
          synchronize: false,
          logging: ['error', 'warn'],
          migrations: [
            'database/migrations/**/*.ts',
            'dist/database/migrations/**/*.js',
          ],
        })
      : new DataSource({
          type: 'postgres',
          host: process.env.POSTGRES_HOST || 'localhost',
          port: parseInt(process.env.POSTGRES_PORT || '5432'),
          username: process.env.POSTGRES_USER || 'dpdp',
          password: process.env.POSTGRES_PASSWORD || 'dpdp',
          database: process.env.POSTGRES_DB || 'dpdp',
          synchronize: false,
          logging: ['error', 'warn'],
          migrations: [
            'database/migrations/**/*.ts',
            'dist/database/migrations/**/*.js',
          ],
        });
  }

  async onModuleInit(): Promise<void> {
    try {
      await this.ensureInitialized();
    } catch (error) {
      this.logger.error(
        'Database unavailable during startup; readiness checks will report degraded',
        error instanceof Error ? error.stack : undefined,
      );
    }
  }

  async ensureInitialized(): Promise<void> {
    if (!this.dataSource.isInitialized) {
      await this.dataSource.initialize();
    }
  }

  getDataSource(): DataSource {
    return this.dataSource;
  }

  async createTenantQueryRunner(tenantId: string): Promise<QueryRunner> {
    const queryRunner = this.dataSource.createQueryRunner();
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