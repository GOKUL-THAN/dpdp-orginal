import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { InitialSchema1682300800001 } from '../../../../database/migrations/1682300800001-initial-schema';

async function migrate(): Promise<void> {
  const databaseUrl = process.env.DATABASE_URL;
  const dataSource = databaseUrl
    ? new DataSource({
        type: 'postgres',
        url: databaseUrl,
        migrations: [InitialSchema1682300800001],
      })
    : new DataSource({
        type: 'postgres',
        host: process.env.POSTGRES_HOST || 'localhost',
        port: parseInt(process.env.POSTGRES_PORT || '5432'),
        username: process.env.POSTGRES_USER || 'dpdp',
        password: process.env.POSTGRES_PASSWORD || 'dpdp',
        database: process.env.POSTGRES_DB || 'dpdp',
        migrations: [InitialSchema1682300800001],
      });

  await dataSource.initialize();
  const applied = await dataSource.runMigrations();
  console.log(`Applied ${applied.length} migration(s)`);
  await dataSource.destroy();
}

migrate().catch((error) => {
  console.error(error);
  process.exit(1);
});
