import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../shared/database/database.service';
import { CreateOrganisationDto } from './organisation.dto';

@Injectable()
export class OrganisationService {
  constructor(private readonly databaseService: DatabaseService) {}

  async list(tenantId: string): Promise<Record<string, unknown>[]> {
    return this.databaseService.getDataSource().query(
      `SELECT id, tenant_id, legal_name, jurisdiction, parent_id, created_at, updated_at
       FROM legal_entities
       WHERE tenant_id = $1
       ORDER BY created_at DESC`,
      [tenantId],
    );
  }

  async create(
    tenantId: string,
    dto: CreateOrganisationDto,
  ): Promise<Record<string, unknown>> {
    const rows = await this.databaseService.getDataSource().query(
      `INSERT INTO legal_entities (tenant_id, legal_name, jurisdiction, parent_id)
       VALUES ($1, $2, $3, $4)
       RETURNING id, tenant_id, legal_name, jurisdiction, parent_id, created_at, updated_at`,
      [tenantId, dto.legalName, dto.jurisdiction ?? null, dto.parentId ?? null],
    );
    return rows[0];
  }

  async get(
    tenantId: string,
    organisationId: string,
  ): Promise<Record<string, unknown>> {
    const rows = await this.databaseService.getDataSource().query(
      `SELECT id, tenant_id, legal_name, jurisdiction, parent_id, created_at, updated_at
       FROM legal_entities
       WHERE tenant_id = $1 AND id = $2`,
      [tenantId, organisationId],
    );
    if (!rows[0]) {
      throw new NotFoundException('Organisation not found');
    }
    return rows[0];
  }
}
