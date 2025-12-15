import { IsString, IsOptional, IsBoolean, IsNumber, IsEnum, IsEmail, Min, Max } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum SmtpType {
    MANAGED = 'MANAGED',
    CUSTOM = 'CUSTOM',
}

export enum SmtpProvider {
    SES = 'SES',
    MAILGUN = 'MAILGUN',
    SENDGRID = 'SENDGRID',
}

export class CreateSmtpConfigDto {
    @ApiProperty({ example: 'Primary SMTP' })
    @IsString()
    name: string;

    @ApiProperty({ enum: SmtpType, default: SmtpType.CUSTOM })
    @IsEnum(SmtpType)
    type: SmtpType;

    // For custom SMTP
    @ApiPropertyOptional({ example: 'smtp.gmail.com' })
    @IsOptional()
    @IsString()
    host?: string;

    @ApiPropertyOptional({ example: 587 })
    @IsOptional()
    @IsNumber()
    @Min(1)
    @Max(65535)
    port?: number;

    @ApiPropertyOptional({ example: 'user@example.com' })
    @IsOptional()
    @IsString()
    username?: string;

    @ApiPropertyOptional({ example: 'password123' })
    @IsOptional()
    @IsString()
    password?: string;

    @ApiPropertyOptional({ default: true })
    @IsOptional()
    @IsBoolean()
    useTls?: boolean;

    // For managed SMTP
    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    domainId?: string;

    @ApiPropertyOptional({ enum: SmtpProvider })
    @IsOptional()
    @IsEnum(SmtpProvider)
    provider?: SmtpProvider;

    // Common
    @ApiProperty({ example: 'noreply@company.com' })
    @IsEmail()
    fromEmail: string;

    @ApiPropertyOptional({ example: 'Company Security' })
    @IsOptional()
    @IsString()
    fromName?: string;

    @ApiPropertyOptional({ default: false })
    @IsOptional()
    @IsBoolean()
    isDefault?: boolean;
}

export class UpdateSmtpConfigDto {
    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    name?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    host?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsNumber()
    @Min(1)
    @Max(65535)
    port?: number;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    username?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    password?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsBoolean()
    useTls?: boolean;

    @ApiPropertyOptional()
    @IsOptional()
    @IsEmail()
    fromEmail?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    fromName?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsBoolean()
    isDefault?: boolean;
}

export class TestSmtpConnectionDto {
    @ApiProperty({ example: 'test@example.com', description: 'Email to send test to' })
    @IsEmail()
    testEmail: string;
}

export class SmtpQueryDto {
    @ApiPropertyOptional({ enum: SmtpType })
    @IsOptional()
    @IsEnum(SmtpType)
    type?: SmtpType;

    @ApiPropertyOptional()
    @IsOptional()
    @IsBoolean()
    isVerified?: boolean;

    @ApiPropertyOptional({ default: 1 })
    @IsOptional()
    page?: number = 1;

    @ApiPropertyOptional({ default: 20 })
    @IsOptional()
    limit?: number = 20;
}
