import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Request } from 'express';
import { JwtStrategy } from '../auth/jwt.strategy';
import { CreateOrganisationDto } from './organisation.dto';
import { OrganisationService } from './organisation.service';

interface TenantRequest extends Request {
  tenantId: string;
}

@Controller('organisations')
@UseGuards(JwtStrategy)
export class OrganisationController {
  constructor(private readonly organisationService: OrganisationService) {}

  @Get()
  list(@Req() request: TenantRequest) {
    return this.organisationService.list(request.tenantId);
  }

  @Post()
  create(
    @Req() request: TenantRequest,
    @Body() dto: CreateOrganisationDto,
  ) {
    return this.organisationService.create(request.tenantId, dto);
  }

  @Get(':id')
  get(
    @Req() request: TenantRequest,
    @Param('id') organisationId: string,
  ) {
    return this.organisationService.get(request.tenantId, organisationId);
  }
}
