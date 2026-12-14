import { Module } from '@nestjs/common';
import { TenancyModule } from './tenancy/tenancy.module';
import { OrganisationModule } from './organisation/organisation.module';
import { UsersModule } from './users/users.module';
import { RolesModule } from './roles/roles.module';
import { ConfigModule } from '@nestjs/config';
import { TenantContextService } from './shared/tenant-context.service';
import { ClsModule } from 'nestjs-cls';
import { GlobalExceptionFilter } from './exception.filter';
import { LoggingInterceptor } from './logging.interceptor';
import { ConnectorModule } from './connector/connector.module';
import { WorkflowModule } from './workflow/workflow.module';
import { OpaModule } from './policy/opa.module';
import { WorkflowEventsModule } from './workflow-events/workflow-events.module';
import { AuditModule } from './audit/audit.module';
import { LegalModule } from './legal/legal.module';
import { CloudModule } from './cloud/cloud.module';
import { KeyManagementModule } from './key-management/key-management.module';
import { DeploymentModule } from './deployment/deployment.module';
import { HealthController } from './health.controller';

@Module({
  imports: [
    // Configuration - must be first
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '.env.local', '.env.${process.env.NODE_ENV}'],
      expandVariables: true,
    }),

    // CLS (Context Logical Storage) - for request-scoped data
    ClsModule.forRoot({
      global: true,
      middleware: {
        mount: true,
        setup: (_request, _response, next) => {
          next();
        },
      },
    }),

    // Tenancy context - provides current tenant to all services
    TenancyModule,

    // Core domain modules
    OrganisationModule,
    UsersModule,
    RolesModule,

    // Authentication module
    // (Auth integration deferred - header-based auth operational)

    // Infrastructure modules
    ConnectorModule,
    WorkflowModule,

    // Policy and compliance module
    OpaModule,

    // Workflow events module
    WorkflowEventsModule,

    // Audit module
    AuditModule,

    // Legal control versioning module
    LegalModule,

    // Multi-cloud adapter module
    CloudModule,

    // Key management module
    KeyManagementModule,

    // Deployment module
    DeploymentModule,
  ],

  providers: [
    TenantContextService,
    GlobalExceptionFilter,
    LoggingInterceptor,
  ],

  controllers: [HealthController],
})
export class AppModule {}