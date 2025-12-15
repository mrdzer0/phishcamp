import { Controller, Post, Body, Get, Param, UseGuards, Headers } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiHeader } from '@nestjs/swagger';
import { GoPhishService } from './gophish.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('GoPhish')
@Controller('gophish')
export class GoPhishController {
    constructor(private gophishService: GoPhishService) { }

    @Post('webhook')
    @ApiOperation({ summary: 'Handle GoPhish webhook events' })
    async handleWebhook(@Body() payload: any) {
        await this.gophishService.handleWebhook(payload);
        return { received: true };
    }

    @Post('campaigns/:id/sync')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Sync campaign results from GoPhish' })
    async syncCampaignResults(@Param('id') id: string) {
        await this.gophishService.syncCampaignResults(id);
        return { message: 'Campaign results synced successfully' };
    }
}
