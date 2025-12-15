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
    Req,
    Headers,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiHeader } from '@nestjs/swagger';
import { CampaignService } from './campaign.service';
import { CreateCampaignDto, UpdateCampaignDto, CampaignQueryDto } from './dto/campaign.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Campaigns')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@ApiHeader({ name: 'x-organization-id', required: true })
@Controller('campaigns')
export class CampaignController {
    constructor(private campaignService: CampaignService) { }

    @Post()
    @ApiOperation({ summary: 'Create a new campaign' })
    create(
        @Headers('x-organization-id') orgId: string,
        @Body() dto: CreateCampaignDto,
    ) {
        return this.campaignService.create(orgId, dto);
    }

    @Get()
    @ApiOperation({ summary: 'Get all campaigns for organization' })
    findAll(
        @Headers('x-organization-id') orgId: string,
        @Query() query: CampaignQueryDto,
    ) {
        return this.campaignService.findAll(orgId, query);
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get campaign by ID' })
    findOne(
        @Headers('x-organization-id') orgId: string,
        @Param('id') id: string,
    ) {
        return this.campaignService.findOne(orgId, id);
    }

    @Patch(':id')
    @ApiOperation({ summary: 'Update campaign' })
    update(
        @Headers('x-organization-id') orgId: string,
        @Param('id') id: string,
        @Body() dto: UpdateCampaignDto,
    ) {
        return this.campaignService.update(orgId, id, dto);
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Delete campaign' })
    delete(
        @Headers('x-organization-id') orgId: string,
        @Param('id') id: string,
    ) {
        return this.campaignService.delete(orgId, id);
    }

    @Post(':id/launch')
    @ApiOperation({ summary: 'Launch campaign' })
    launch(
        @Headers('x-organization-id') orgId: string,
        @Param('id') id: string,
    ) {
        return this.campaignService.launch(orgId, id);
    }

    @Post(':id/pause')
    @ApiOperation({ summary: 'Pause running campaign' })
    pause(
        @Headers('x-organization-id') orgId: string,
        @Param('id') id: string,
    ) {
        return this.campaignService.pause(orgId, id);
    }

    @Post(':id/complete')
    @ApiOperation({ summary: 'Complete campaign' })
    complete(
        @Headers('x-organization-id') orgId: string,
        @Param('id') id: string,
    ) {
        return this.campaignService.complete(orgId, id);
    }

    @Get(':id/stats')
    @ApiOperation({ summary: 'Get campaign statistics' })
    getStats(
        @Headers('x-organization-id') orgId: string,
        @Param('id') id: string,
    ) {
        return this.campaignService.getStats(orgId, id);
    }
}
