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
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiHeader } from '@nestjs/swagger';
import { TemplateService } from './template.service';
import {
    CreateEmailTemplateDto,
    UpdateEmailTemplateDto,
    CreateLandingPageDto,
    UpdateLandingPageDto,
    TemplateQueryDto,
} from './dto/template.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Templates')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@ApiHeader({ name: 'x-organization-id', required: true })
@Controller('templates')
export class TemplateController {
    constructor(private templateService: TemplateService) { }

    // ========================================
    // EMAIL TEMPLATES
    // ========================================

    @Post('email')
    @ApiOperation({ summary: 'Create email template' })
    createEmailTemplate(
        @Headers('x-organization-id') orgId: string,
        @Body() dto: CreateEmailTemplateDto,
    ) {
        return this.templateService.createEmailTemplate(orgId, dto);
    }

    @Get('email')
    @ApiOperation({ summary: 'Get all email templates' })
    findAllEmailTemplates(
        @Headers('x-organization-id') orgId: string,
        @Query() query: TemplateQueryDto,
    ) {
        return this.templateService.findAllEmailTemplates(orgId, query);
    }

    @Get('email/:id')
    @ApiOperation({ summary: 'Get email template by ID' })
    findOneEmailTemplate(
        @Headers('x-organization-id') orgId: string,
        @Param('id') id: string,
    ) {
        return this.templateService.findOneEmailTemplate(orgId, id);
    }

    @Patch('email/:id')
    @ApiOperation({ summary: 'Update email template' })
    updateEmailTemplate(
        @Headers('x-organization-id') orgId: string,
        @Param('id') id: string,
        @Body() dto: UpdateEmailTemplateDto,
    ) {
        return this.templateService.updateEmailTemplate(orgId, id, dto);
    }

    @Delete('email/:id')
    @ApiOperation({ summary: 'Delete email template' })
    deleteEmailTemplate(
        @Headers('x-organization-id') orgId: string,
        @Param('id') id: string,
    ) {
        return this.templateService.deleteEmailTemplate(orgId, id);
    }

    @Post('email/:id/duplicate')
    @ApiOperation({ summary: 'Duplicate email template' })
    duplicateEmailTemplate(
        @Headers('x-organization-id') orgId: string,
        @Param('id') id: string,
    ) {
        return this.templateService.duplicateEmailTemplate(orgId, id);
    }

    // ========================================
    // LANDING PAGES
    // ========================================

    @Post('landing-page')
    @ApiOperation({ summary: 'Create landing page' })
    createLandingPage(
        @Headers('x-organization-id') orgId: string,
        @Body() dto: CreateLandingPageDto,
    ) {
        return this.templateService.createLandingPage(orgId, dto);
    }

    @Get('landing-page')
    @ApiOperation({ summary: 'Get all landing pages' })
    findAllLandingPages(
        @Headers('x-organization-id') orgId: string,
        @Query() query: TemplateQueryDto,
    ) {
        return this.templateService.findAllLandingPages(orgId, query);
    }

    @Get('landing-page/:id')
    @ApiOperation({ summary: 'Get landing page by ID' })
    findOneLandingPage(
        @Headers('x-organization-id') orgId: string,
        @Param('id') id: string,
    ) {
        return this.templateService.findOneLandingPage(orgId, id);
    }

    @Patch('landing-page/:id')
    @ApiOperation({ summary: 'Update landing page' })
    updateLandingPage(
        @Headers('x-organization-id') orgId: string,
        @Param('id') id: string,
        @Body() dto: UpdateLandingPageDto,
    ) {
        return this.templateService.updateLandingPage(orgId, id, dto);
    }

    @Delete('landing-page/:id')
    @ApiOperation({ summary: 'Delete landing page' })
    deleteLandingPage(
        @Headers('x-organization-id') orgId: string,
        @Param('id') id: string,
    ) {
        return this.templateService.deleteLandingPage(orgId, id);
    }

    @Post('landing-page/:id/duplicate')
    @ApiOperation({ summary: 'Duplicate landing page' })
    duplicateLandingPage(
        @Headers('x-organization-id') orgId: string,
        @Param('id') id: string,
    ) {
        return this.templateService.duplicateLandingPage(orgId, id);
    }
}
