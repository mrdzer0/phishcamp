import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../infrastructure/database/prisma.service';

@Injectable()
export class OrganizationService {
    constructor(private prisma: PrismaService) { }

    async findAll(userId: string) {
        return this.prisma.organizationMember.findMany({
            where: { userId },
            include: { organization: true },
        });
    }

    async findOne(id: string, userId: string) {
        return this.prisma.organization.findFirst({
            where: {
                id,
                members: { some: { userId } },
            },
        });
    }

    async update(id: string, userId: string, data: { name?: string; settings?: any }) {
        // Verify user has access
        await this.findOne(id, userId);

        return this.prisma.organization.update({
            where: { id },
            data,
        });
    }
}
