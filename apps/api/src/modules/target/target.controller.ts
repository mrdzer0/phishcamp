import {
    Controller,
    Get,
    Post,
    Patch,
    Delete,
    Body,
    Param,
    Query,
    UseGuards,
    Headers,
    UseInterceptors,
    UploadedFile,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiHeader, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { TargetService } from './target.service';
import {
    CreateTargetGroupDto,
    UpdateTargetGroupDto,
    CreateTargetDto,
    UpdateTargetDto,
    BulkImportTargetDto,
    TargetQueryDto,
    TargetGroupQueryDto,
} from './dto/target.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Targets')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@ApiHeader({ name: 'x-organization-id', required: true })
@Controller('targets')
export class TargetController {
    constructor(private targetService: TargetService) { }

    // ========================================
    // TARGET GROUPS
    // ========================================

    @Post('groups')
    @ApiOperation({ summary: 'Create target group' })
    createGroup(
        @Headers('x-organization-id') orgId: string,
        @Body() dto: CreateTargetGroupDto,
    ) {
        return this.targetService.createGroup(orgId, dto);
    }

    @Get('groups')
    @ApiOperation({ summary: 'Get all target groups' })
    findAllGroups(
        @Headers('x-organization-id') orgId: string,
        @Query() query: TargetGroupQueryDto,
    ) {
        return this.targetService.findAllGroups(orgId, query);
    }

    @Get('groups/:id')
    @ApiOperation({ summary: 'Get target group by ID' })
    findOneGroup(
        @Headers('x-organization-id') orgId: string,
        @Param('id') id: string,
    ) {
        return this.targetService.findOneGroup(orgId, id);
    }

    @Patch('groups/:id')
    @ApiOperation({ summary: 'Update target group' })
    updateGroup(
        @Headers('x-organization-id') orgId: string,
        @Param('id') id: string,
        @Body() dto: UpdateTargetGroupDto,
    ) {
        return this.targetService.updateGroup(orgId, id, dto);
    }

    @Delete('groups/:id')
    @ApiOperation({ summary: 'Delete target group' })
    deleteGroup(
        @Headers('x-organization-id') orgId: string,
        @Param('id') id: string,
    ) {
        return this.targetService.deleteGroup(orgId, id);
    }

    @Post('groups/:id/duplicate')
    @ApiOperation({ summary: 'Duplicate target group with all targets' })
    duplicateGroup(
        @Headers('x-organization-id') orgId: string,
        @Param('id') id: string,
    ) {
        return this.targetService.duplicateGroup(orgId, id);
    }

    // ========================================
    // INDIVIDUAL TARGETS
    // ========================================

    @Post('groups/:groupId/targets')
    @ApiOperation({ summary: 'Add target to group' })
    createTarget(
        @Headers('x-organization-id') orgId: string,
        @Param('groupId') groupId: string,
        @Body() dto: CreateTargetDto,
    ) {
        return this.targetService.createTarget(orgId, groupId, dto);
    }

    @Get('groups/:groupId/targets')
    @ApiOperation({ summary: 'Get all targets in group' })
    findAllTargets(
        @Headers('x-organization-id') orgId: string,
        @Param('groupId') groupId: string,
        @Query() query: TargetQueryDto,
    ) {
        return this.targetService.findAllTargets(orgId, groupId, query);
    }

    @Get('groups/:groupId/targets/:id')
    @ApiOperation({ summary: 'Get target by ID' })
    findOneTarget(
        @Headers('x-organization-id') orgId: string,
        @Param('groupId') groupId: string,
        @Param('id') id: string,
    ) {
        return this.targetService.findOneTarget(orgId, groupId, id);
    }

    @Patch('groups/:groupId/targets/:id')
    @ApiOperation({ summary: 'Update target' })
    updateTarget(
        @Headers('x-organization-id') orgId: string,
        @Param('groupId') groupId: string,
        @Param('id') id: string,
        @Body() dto: UpdateTargetDto,
    ) {
        return this.targetService.updateTarget(orgId, groupId, id, dto);
    }

    @Delete('groups/:groupId/targets/:id')
    @ApiOperation({ summary: 'Delete target' })
    deleteTarget(
        @Headers('x-organization-id') orgId: string,
        @Param('groupId') groupId: string,
        @Param('id') id: string,
    ) {
        return this.targetService.deleteTarget(orgId, groupId, id);
    }

    // ========================================
    // BULK OPERATIONS
    // ========================================

    @Post('groups/:groupId/import')
    @ApiOperation({ summary: 'Bulk import targets' })
    bulkImport(
        @Headers('x-organization-id') orgId: string,
        @Param('groupId') groupId: string,
        @Body() dto: BulkImportTargetDto,
    ) {
        return this.targetService.bulkImport(orgId, groupId, dto);
    }

    @Post('groups/:groupId/import-csv')
    @ApiOperation({ summary: 'Import targets from CSV file' })
    @ApiConsumes('multipart/form-data')
    @ApiBody({
        schema: {
            type: 'object',
            properties: {
                file: { type: 'string', format: 'binary' },
            },
        },
    })
    @UseInterceptors(FileInterceptor('file'))
    async importCsv(
        @Headers('x-organization-id') orgId: string,
        @Param('groupId') groupId: string,
        @UploadedFile() file: Express.Multer.File,
    ) {
        const csvContent = file.buffer.toString('utf-8');
        const targets = await this.targetService.parseCsv(csvContent);
        return this.targetService.bulkImport(orgId, groupId, { targets });
    }

    @Delete('groups/:groupId/bulk')
    @ApiOperation({ summary: 'Bulk delete targets' })
    bulkDelete(
        @Headers('x-organization-id') orgId: string,
        @Param('groupId') groupId: string,
        @Body() body: { targetIds: string[] },
    ) {
        return this.targetService.bulkDelete(orgId, groupId, body.targetIds);
    }
}
