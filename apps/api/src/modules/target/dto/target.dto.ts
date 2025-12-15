import { IsString, IsEmail, IsOptional, IsUUID, IsArray, ValidateNested, IsObject } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

// Target Group DTOs
export class CreateTargetGroupDto {
    @ApiProperty({ example: 'IT Department' })
    @IsString()
    name: string;

    @ApiPropertyOptional({ example: 'Targets from IT department' })
    @IsOptional()
    @IsString()
    description?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsUUID()
    projectId?: string;
}

export class UpdateTargetGroupDto {
    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    name?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    description?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsUUID()
    projectId?: string;
}

// Individual Target DTOs
export class CreateTargetDto {
    @ApiProperty({ example: 'john.doe@example.com' })
    @IsEmail()
    email: string;

    @ApiPropertyOptional({ example: 'John' })
    @IsOptional()
    @IsString()
    firstName?: string;

    @ApiPropertyOptional({ example: 'Doe' })
    @IsOptional()
    @IsString()
    lastName?: string;

    @ApiPropertyOptional({ example: 'Software Engineer' })
    @IsOptional()
    @IsString()
    position?: string;

    @ApiPropertyOptional({ example: 'Engineering' })
    @IsOptional()
    @IsString()
    department?: string;

    @ApiPropertyOptional({ type: Object })
    @IsOptional()
    @IsObject()
    metadata?: Record<string, any>;
}

export class UpdateTargetDto {
    @ApiPropertyOptional()
    @IsOptional()
    @IsEmail()
    email?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    firstName?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    lastName?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    position?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    department?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsObject()
    metadata?: Record<string, any>;
}

// Bulk Import
export class BulkImportTargetDto {
    @ApiProperty({ type: [CreateTargetDto] })
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => CreateTargetDto)
    targets: CreateTargetDto[];
}

export class TargetQueryDto {
    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    search?: string;

    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    department?: string;

    @ApiPropertyOptional({ default: 1 })
    @IsOptional()
    page?: number = 1;

    @ApiPropertyOptional({ default: 50 })
    @IsOptional()
    limit?: number = 50;
}

export class TargetGroupQueryDto {
    @ApiPropertyOptional()
    @IsOptional()
    @IsUUID()
    projectId?: string;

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

// CSV Import Result
export class CsvImportResultDto {
    imported: number;
    skipped: number;
    errors: Array<{ row: number; email: string; error: string }>;
}
