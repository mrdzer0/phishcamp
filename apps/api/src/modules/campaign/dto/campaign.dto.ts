import { IsString, IsUUID, IsOptional, IsDateString, IsEnum } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum CampaignStatus {
    DRAFT = 'DRAFT',
    SCHEDULED = 'SCHEDULED',
    RUNNING = 'RUNNING',
    PAUSED = 'PAUSED',
    COMPLETED = 'COMPLETED',
}

export class CreateCampaignDto {
    @ApiProperty({ example: 'Q1 Phishing Awareness' })
    @IsString()
    name: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsUUID()
    projectId?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsUUID()
    emailTemplateId?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsUUID()
    landingPageId?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsUUID()
    smtpConfigId?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsUUID()
    targetGroupId?: string;

    @ApiPropertyOptional({ example: '2024-01-15T10:00:00Z' })
    @IsOptional()
    @IsDateString()
    scheduledAt?: string;

    @ApiPropertyOptional({ example: '2024-01-20T10:00:00Z' })
    @IsOptional()
    @IsDateString()
    sendByDate?: string;

    @ApiPropertyOptional({ example: 'https://phishing.example.com/login' })
    @IsOptional()
    @IsString()
    phishingUrl?: string;
}

export class UpdateCampaignDto {
    @ApiPropertyOptional({ example: 'Updated Campaign Name' })
    @IsOptional()
    @IsString()
    name?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsUUID()
    projectId?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsUUID()
    emailTemplateId?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsUUID()
    landingPageId?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsUUID()
    smtpConfigId?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsUUID()
    targetGroupId?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsDateString()
    scheduledAt?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsDateString()
    sendByDate?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    phishingUrl?: string;

    @ApiPropertyOptional({ enum: CampaignStatus })
    @IsOptional()
    @IsEnum(CampaignStatus)
    status?: CampaignStatus;
}

export class CampaignQueryDto {
    @ApiPropertyOptional()
    @IsOptional()
    @IsUUID()
    projectId?: string;

    @ApiPropertyOptional({ enum: CampaignStatus })
    @IsOptional()
    @IsEnum(CampaignStatus)
    status?: CampaignStatus;

    @ApiPropertyOptional({ default: 1 })
    @IsOptional()
    page?: number = 1;

    @ApiPropertyOptional({ default: 10 })
    @IsOptional()
    limit?: number = 10;
}
