import { IsString, IsOptional, IsBoolean, IsArray, IsEnum } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

// Email Template DTOs
export class CreateEmailTemplateDto {
    @ApiProperty({ example: 'Password Reset Notification' })
    @IsString()
    name: string;

    @ApiProperty({ example: 'Your password has been reset' })
    @IsString()
    subject: string;

    @ApiPropertyOptional({ example: '<html><body>Click here to reset...</body></html>' })
    @IsOptional()
    @IsString()
    htmlContent?: string;

    @ApiPropertyOptional({ example: 'Click here to reset your password...' })
    @IsOptional()
    @IsString()
    textContent?: string;

    @ApiPropertyOptional({ example: 'credential-harvesting' })
    @IsOptional()
    @IsString()
    category?: string;

    @ApiPropertyOptional({ type: [Object] })
    @IsOptional()
    @IsArray()
    attachments?: any[];
}

export class UpdateEmailTemplateDto {
    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    name?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    subject?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    htmlContent?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    textContent?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    category?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsArray()
    attachments?: any[];
}

// Landing Page DTOs
export class CreateLandingPageDto {
    @ApiProperty({ example: 'Office 365 Login' })
    @IsString()
    name: string;

    @ApiProperty({ example: '<html><body><form>...</form></body></html>' })
    @IsString()
    htmlContent: string;

    @ApiPropertyOptional({ default: true })
    @IsOptional()
    @IsBoolean()
    captureCredentials?: boolean;

    @ApiPropertyOptional({ default: false })
    @IsOptional()
    @IsBoolean()
    capturePasswords?: boolean;

    @ApiPropertyOptional({ example: 'https://real-site.com' })
    @IsOptional()
    @IsString()
    redirectUrl?: string;
}

export class UpdateLandingPageDto {
    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    name?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    htmlContent?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsBoolean()
    captureCredentials?: boolean;

    @ApiPropertyOptional()
    @IsOptional()
    @IsBoolean()
    capturePasswords?: boolean;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    redirectUrl?: string;
}

export class TemplateQueryDto {
    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    category?: string;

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

    @ApiPropertyOptional({ description: 'Include global templates' })
    @IsOptional()
    @IsBoolean()
    includeGlobal?: boolean = true;
}
