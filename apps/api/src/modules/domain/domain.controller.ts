import {
    Controller,
    Get,
    Post,
    Delete,
    Body,
    Param,
    Query,
    UseGuards,
    Headers,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiHeader } from '@nestjs/swagger';
import { DomainService } from './domain.service';
import { CreateDomainDto, DomainQueryDto } from './dto/domain.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Domains')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@ApiHeader({ name: 'x-organization-id', required: true })
@Controller('domains')
export class DomainController {
    constructor(private domainService: DomainService) { }

    @Post()
    @ApiOperation({ summary: 'Add a domain for verification' })
    create(
        @Headers('x-organization-id') orgId: string,
        @Body() dto: CreateDomainDto,
    ) {
        return this.domainService.create(orgId, dto);
    }

    @Get()
    @ApiOperation({ summary: 'Get all domains' })
    findAll(
        @Headers('x-organization-id') orgId: string,
        @Query() query: DomainQueryDto,
    ) {
        return this.domainService.findAll(orgId, query);
    }

    @Get('verified')
    @ApiOperation({ summary: 'Get all verified domains' })
    getVerifiedDomains(@Headers('x-organization-id') orgId: string) {
        return this.domainService.getVerifiedDomains(orgId);
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get domain by ID' })
    findOne(
        @Headers('x-organization-id') orgId: string,
        @Param('id') id: string,
    ) {
        return this.domainService.findOne(orgId, id);
    }

    @Get(':id/dns-records')
    @ApiOperation({ summary: 'Get required DNS records for domain' })
    getDnsRecords(
        @Headers('x-organization-id') orgId: string,
        @Param('id') id: string,
    ) {
        return this.domainService.getDnsRecords(orgId, id);
    }

    @Post(':id/verify')
    @ApiOperation({ summary: 'Verify domain DNS records' })
    verifyDomain(
        @Headers('x-organization-id') orgId: string,
        @Param('id') id: string,
    ) {
        return this.domainService.verifyDomain(orgId, id);
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Delete domain' })
    delete(
        @Headers('x-organization-id') orgId: string,
        @Param('id') id: string,
    ) {
        return this.domainService.delete(orgId, id);
    }
}
