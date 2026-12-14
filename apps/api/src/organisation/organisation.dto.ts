import { IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';

export class CreateOrganisationDto {
  @IsString()
  @MaxLength(255)
  legalName!: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  jurisdiction?: string;

  @IsOptional()
  @IsUUID()
  parentId?: string;
}
