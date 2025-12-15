import { Controller, Get, Patch, Param, Body, UseGuards, Req } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { OrganizationService } from './organization.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Organizations')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('organizations')
export class OrganizationController {
    constructor(private organizationService: OrganizationService) { }

    @Get()
    findAll(@Req() req: any) {
        return this.organizationService.findAll(req.user.id);
    }

    @Get(':id')
    findOne(@Param('id') id: string, @Req() req: any) {
        return this.organizationService.findOne(id, req.user.id);
    }

    @Patch(':id')
    update(@Param('id') id: string, @Body() data: any, @Req() req: any) {
        return this.organizationService.update(id, req.user.id, data);
    }
}
