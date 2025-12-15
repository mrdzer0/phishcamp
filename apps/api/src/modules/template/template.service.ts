import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../infrastructure/database/prisma.service';
import {
    CreateEmailTemplateDto,
    UpdateEmailTemplateDto,
    CreateLandingPageDto,
    UpdateLandingPageDto,
    TemplateQueryDto,
} from './dto/template.dto';

@Injectable()
export class TemplateService {
    constructor(private prisma: PrismaService) { }

    // ========================================
    // EMAIL TEMPLATES
    // ========================================

    async createEmailTemplate(organizationId: string, dto: CreateEmailTemplateDto) {
        return this.prisma.emailTemplate.create({
            data: {
                organizationId,
                name: dto.name,
                subject: dto.subject,
                htmlContent: dto.htmlContent,
                textContent: dto.textContent,
                category: dto.category,
                attachments: dto.attachments || [],
            },
        });
    }

    async findAllEmailTemplates(organizationId: string, query: TemplateQueryDto) {
        const { category, search, page = 1, limit = 20, includeGlobal = true } = query;
        const skip = (page - 1) * limit;

        const where: any = {
            OR: [
                { organizationId },
                ...(includeGlobal ? [{ isGlobal: true }] : []),
            ],
        };

        if (category) where.category = category;
        if (search) {
            where.AND = [
                {
                    OR: [
                        { name: { contains: search, mode: 'insensitive' } },
                        { subject: { contains: search, mode: 'insensitive' } },
                    ],
                },
            ];
        }

        const [templates, total] = await Promise.all([
            this.prisma.emailTemplate.findMany({
                where,
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' },
            }),
            this.prisma.emailTemplate.count({ where }),
        ]);

        return {
            data: templates,
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }

    async findOneEmailTemplate(organizationId: string, id: string) {
        const template = await this.prisma.emailTemplate.findFirst({
            where: {
                id,
                OR: [{ organizationId }, { isGlobal: true }],
            },
        });

        if (!template) {
            throw new NotFoundException('Email template not found');
        }

        return template;
    }

    async updateEmailTemplate(organizationId: string, id: string, dto: UpdateEmailTemplateDto) {
        const template = await this.prisma.emailTemplate.findFirst({
            where: { id, organizationId },
        });

        if (!template) {
            throw new NotFoundException('Email template not found or not owned by organization');
        }

        return this.prisma.emailTemplate.update({
            where: { id },
            data: {
                name: dto.name,
                subject: dto.subject,
                htmlContent: dto.htmlContent,
                textContent: dto.textContent,
                category: dto.category,
                attachments: dto.attachments,
            },
        });
    }

    async deleteEmailTemplate(organizationId: string, id: string) {
        const template = await this.prisma.emailTemplate.findFirst({
            where: { id, organizationId },
        });

        if (!template) {
            throw new NotFoundException('Email template not found or not owned by organization');
        }

        await this.prisma.emailTemplate.delete({ where: { id } });
        return { message: 'Email template deleted successfully' };
    }

    async duplicateEmailTemplate(organizationId: string, id: string) {
        const original = await this.findOneEmailTemplate(organizationId, id);

        return this.prisma.emailTemplate.create({
            data: {
                organizationId,
                name: `${original.name} (Copy)`,
                subject: original.subject,
                htmlContent: original.htmlContent,
                textContent: original.textContent,
                category: original.category,
                attachments: original.attachments as any,
            },
        });
    }

    // ========================================
    // LANDING PAGES
    // ========================================

    async createLandingPage(organizationId: string, dto: CreateLandingPageDto) {
        return this.prisma.landingPage.create({
            data: {
                organizationId,
                name: dto.name,
                htmlContent: dto.htmlContent,
                captureCredentials: dto.captureCredentials ?? true,
                capturePasswords: dto.capturePasswords ?? false,
                redirectUrl: dto.redirectUrl,
            },
        });
    }

    async findAllLandingPages(organizationId: string, query: TemplateQueryDto) {
        const { search, page = 1, limit = 20, includeGlobal = true } = query;
        const skip = (page - 1) * limit;

        const where: any = {
            OR: [
                { organizationId },
                ...(includeGlobal ? [{ isGlobal: true }] : []),
            ],
        };

        if (search) {
            where.AND = [{ name: { contains: search, mode: 'insensitive' } }];
        }

        const [pages, total] = await Promise.all([
            this.prisma.landingPage.findMany({
                where,
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' },
            }),
            this.prisma.landingPage.count({ where }),
        ]);

        return {
            data: pages,
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }

    async findOneLandingPage(organizationId: string, id: string) {
        const page = await this.prisma.landingPage.findFirst({
            where: {
                id,
                OR: [{ organizationId }, { isGlobal: true }],
            },
        });

        if (!page) {
            throw new NotFoundException('Landing page not found');
        }

        return page;
    }

    async updateLandingPage(organizationId: string, id: string, dto: UpdateLandingPageDto) {
        const page = await this.prisma.landingPage.findFirst({
            where: { id, organizationId },
        });

        if (!page) {
            throw new NotFoundException('Landing page not found or not owned by organization');
        }

        return this.prisma.landingPage.update({
            where: { id },
            data: {
                name: dto.name,
                htmlContent: dto.htmlContent,
                captureCredentials: dto.captureCredentials,
                capturePasswords: dto.capturePasswords,
                redirectUrl: dto.redirectUrl,
            },
        });
    }

    async deleteLandingPage(organizationId: string, id: string) {
        const page = await this.prisma.landingPage.findFirst({
            where: { id, organizationId },
        });

        if (!page) {
            throw new NotFoundException('Landing page not found or not owned by organization');
        }

        await this.prisma.landingPage.delete({ where: { id } });
        return { message: 'Landing page deleted successfully' };
    }

    async duplicateLandingPage(organizationId: string, id: string) {
        const original = await this.findOneLandingPage(organizationId, id);

        return this.prisma.landingPage.create({
            data: {
                organizationId,
                name: `${original.name} (Copy)`,
                htmlContent: original.htmlContent,
                captureCredentials: original.captureCredentials,
                capturePasswords: original.capturePasswords,
                redirectUrl: original.redirectUrl,
            },
        });
    }
}
