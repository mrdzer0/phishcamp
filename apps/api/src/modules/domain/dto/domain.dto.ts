import { IsString, IsOptional, IsEnum, Matches } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum DomainStatus {
    PENDING = 'PENDING',
    VERIFYING = 'VERIFYING',
    VERIFIED = 'VERIFIED',
    FAILED = 'FAILED',
}

export class CreateDomainDto {
    @ApiProperty({ example: 'mail.company.com', description: 'Domain to use for sending emails' })
    @IsString()
    @Matches(/^[a-zA-Z0-9][a-zA-Z0-9-_.]+[a-zA-Z0-9]$/, {
        message: 'Invalid domain format',
    })
    domain: string;
}

export class UpdateDomainDto {
    @ApiPropertyOptional({ enum: DomainStatus })
    @IsOptional()
    @IsEnum(DomainStatus)
    status?: DomainStatus;
}

export class DomainQueryDto {
    @ApiPropertyOptional({ enum: DomainStatus })
    @IsOptional()
    @IsEnum(DomainStatus)
    status?: DomainStatus;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    search?: string;

    @ApiPropertyOptional({ default: 1 })
    @IsOptional()
    page?: number = 1;

    @ApiPropertyOptional({ default: 20 })
    @IsOptional()
    limit?: number = 20;
}

// DNS Records response
export interface DnsRecord {
    type: 'TXT' | 'CNAME' | 'MX';
    name: string;
    value: string;
    priority?: number;
    verified?: boolean;
}

export interface DomainDnsRecords {
    spf: DnsRecord;
    dkim: DnsRecord[];
    dmarc: DnsRecord;
    mx?: DnsRecord;
}
