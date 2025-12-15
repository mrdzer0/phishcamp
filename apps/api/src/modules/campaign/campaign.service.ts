import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../infrastructure/database/prisma.service';
import { CreateCampaignDto, UpdateCampaignDto, CampaignQueryDto } from './dto/campaign.dto';
import { GoPhishService } from '../gophish/gophish.service';

@Injectable()
export class CampaignService {
    constructor(
        private prisma: PrismaService,
        private gophishService: GoPhishService,
    ) { }

    async create(organizationId: string, dto: CreateCampaignDto) {
        const campaign = await this.prisma.campaign.create({
            data: {
                organizationId,
                name: dto.name,
                projectId: dto.projectId,
                emailTemplateId: dto.emailTemplateId,
                landingPageId: dto.landingPageId,
                smtpConfigId: dto.smtpConfigId,
                targetGroupId: dto.targetGroupId,
                scheduledAt: dto.scheduledAt ? new Date(dto.scheduledAt) : null,
                sendByDate: dto.sendByDate ? new Date(dto.sendByDate) : null,
                phishingUrl: dto.phishingUrl,
                status: 'DRAFT',
            },
            include: {
                project: true,
                emailTemplate: true,
                landingPage: true,
                smtpConfig: true,
                targetGroup: {
                    include: {
                        _count: { select: { targets: true } },
                    },
                },
            },
        });

        return campaign;
    }

    async findAll(organizationId: string, query: CampaignQueryDto) {
        const { projectId, status, page = 1, limit = 10 } = query;
        const skip = (page - 1) * limit;

        const where: any = { organizationId };
        if (projectId) where.projectId = projectId;
        if (status) where.status = status;

        const [campaigns, total] = await Promise.all([
            this.prisma.campaign.findMany({
                where,
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' },
                include: {
                    project: true,
                    emailTemplate: { select: { id: true, name: true } },
                    landingPage: { select: { id: true, name: true } },
                    targetGroup: {
                        include: {
                            _count: { select: { targets: true } },
                        },
                    },
                    _count: { select: { results: true } },
                },
            }),
            this.prisma.campaign.count({ where }),
        ]);

        return {
            data: campaigns,
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }

    async findOne(organizationId: string, id: string) {
        const campaign = await this.prisma.campaign.findFirst({
            where: { id, organizationId },
            include: {
                project: true,
                emailTemplate: true,
                landingPage: true,
                smtpConfig: true,
                targetGroup: {
                    include: {
                        targets: true,
                        _count: { select: { targets: true } },
                    },
                },
                results: {
                    orderBy: { createdAt: 'desc' },
                },
            },
        });

        if (!campaign) {
            throw new NotFoundException('Campaign not found');
        }

        return campaign;
    }

    async update(organizationId: string, id: string, dto: UpdateCampaignDto) {
        await this.findOne(organizationId, id);

        const campaign = await this.prisma.campaign.update({
            where: { id },
            data: {
                name: dto.name,
                projectId: dto.projectId,
                emailTemplateId: dto.emailTemplateId,
                landingPageId: dto.landingPageId,
                smtpConfigId: dto.smtpConfigId,
                targetGroupId: dto.targetGroupId,
                scheduledAt: dto.scheduledAt ? new Date(dto.scheduledAt) : undefined,
                sendByDate: dto.sendByDate ? new Date(dto.sendByDate) : undefined,
                phishingUrl: dto.phishingUrl,
                status: dto.status,
            },
            include: {
                project: true,
                emailTemplate: true,
                landingPage: true,
                smtpConfig: true,
                targetGroup: true,
            },
        });

        return campaign;
    }

    async delete(organizationId: string, id: string) {
        const campaign = await this.findOne(organizationId, id);

        if (campaign.status === 'RUNNING') {
            throw new ForbiddenException('Cannot delete a running campaign');
        }

        await this.prisma.campaign.delete({ where: { id } });

        return { message: 'Campaign deleted successfully' };
    }

    async launch(organizationId: string, id: string) {
        const campaign = await this.findOne(organizationId, id);

        // Validate campaign has all required fields
        if (!campaign.emailTemplateId) {
            throw new ForbiddenException('Campaign must have an email template');
        }
        if (!campaign.landingPageId) {
            throw new ForbiddenException('Campaign must have a landing page');
        }
        if (!campaign.smtpConfigId) {
            throw new ForbiddenException('Campaign must have an SMTP configuration');
        }
        if (!campaign.targetGroupId) {
            throw new ForbiddenException('Campaign must have a target group');
        }

        // Sync to GoPhish and launch
        const gophishCampaign = await this.gophishService.createCampaign(campaign);

        // Update campaign with GoPhish ID
        const updatedCampaign = await this.prisma.campaign.update({
            where: { id },
            data: {
                status: 'RUNNING',
                startedAt: new Date(),
                gophishCampaignId: gophishCampaign.id,
                gophishInstanceId: gophishCampaign.instanceId,
            },
        });

        return updatedCampaign;
    }

    async pause(organizationId: string, id: string) {
        const campaign = await this.findOne(organizationId, id);

        if (campaign.status !== 'RUNNING') {
            throw new ForbiddenException('Can only pause running campaigns');
        }

        // TODO: Pause in GoPhish if supported

        return this.prisma.campaign.update({
            where: { id },
            data: { status: 'PAUSED' },
        });
    }

    async complete(organizationId: string, id: string) {
        const campaign = await this.findOne(organizationId, id);

        if (campaign.gophishCampaignId) {
            await this.gophishService.completeCampaign(campaign.gophishCampaignId);
        }

        return this.prisma.campaign.update({
            where: { id },
            data: {
                status: 'COMPLETED',
                completedAt: new Date(),
            },
        });
    }

    async getStats(organizationId: string, id: string) {
        const campaign = await this.findOne(organizationId, id);

        const stats = await this.prisma.campaignResult.groupBy({
            by: ['status'],
            where: { campaignId: id },
            _count: { status: true },
        });

        const total = await this.prisma.campaignResult.count({
            where: { campaignId: id },
        });

        const statsMap = stats.reduce((acc: Record<string, number>, stat: { status: string; _count: { status: number } }) => {
            acc[stat.status.toLowerCase()] = stat._count.status;
            return acc;
        }, {} as Record<string, number>);

        return {
            campaignId: id,
            total,
            sent: statsMap.sent || 0,
            opened: statsMap.opened || 0,
            clicked: statsMap.clicked || 0,
            submitted: statsMap.submitted || 0,
            reported: statsMap.reported || 0,
            openRate: total > 0 ? ((statsMap.opened || 0) / total * 100).toFixed(2) : '0',
            clickRate: total > 0 ? ((statsMap.clicked || 0) / total * 100).toFixed(2) : '0',
            submitRate: total > 0 ? ((statsMap.submitted || 0) / total * 100).toFixed(2) : '0',
        };
    }
}
