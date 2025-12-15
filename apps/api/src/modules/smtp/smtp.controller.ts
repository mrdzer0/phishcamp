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
import { SmtpService } from './smtp.service';
import { CreateSmtpConfigDto, UpdateSmtpConfigDto, TestSmtpConnectionDto, SmtpQueryDto } from './dto/smtp.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('SMTP')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@ApiHeader({ name: 'x-organization-id', required: true })
@Controller('smtp')
export class SmtpController {
    constructor(private smtpService: SmtpService) { }

    @Post()
    @ApiOperation({ summary: 'Create SMTP configuration' })
    create(
        @Headers('x-organization-id') orgId: string,
        @Body() dto: CreateSmtpConfigDto,
    ) {
        return this.smtpService.create(orgId, dto);
    }

    @Get()
    @ApiOperation({ summary: 'Get all SMTP configurations' })
    findAll(
        @Headers('x-organization-id') orgId: string,
        @Query() query: SmtpQueryDto,
    ) {
        return this.smtpService.findAll(orgId, query);
    }

    @Get('default')
    @ApiOperation({ summary: 'Get default SMTP configuration' })
    getDefault(@Headers('x-organization-id') orgId: string) {
        return this.smtpService.getDefault(orgId);
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get SMTP configuration by ID' })
    findOne(
        @Headers('x-organization-id') orgId: string,
        @Param('id') id: string,
    ) {
        return this.smtpService.findOne(orgId, id);
    }

    @Patch(':id')
    @ApiOperation({ summary: 'Update SMTP configuration' })
    update(
        @Headers('x-organization-id') orgId: string,
        @Param('id') id: string,
        @Body() dto: UpdateSmtpConfigDto,
    ) {
        return this.smtpService.update(orgId, id, dto);
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Delete SMTP configuration' })
    delete(
        @Headers('x-organization-id') orgId: string,
        @Param('id') id: string,
    ) {
        return this.smtpService.delete(orgId, id);
    }

    @Post(':id/test')
    @ApiOperation({ summary: 'Test SMTP connection and send test email' })
    testConnection(
        @Headers('x-organization-id') orgId: string,
        @Param('id') id: string,
        @Body() dto: TestSmtpConnectionDto,
    ) {
        return this.smtpService.testConnection(orgId, id, dto.testEmail);
    }
}
