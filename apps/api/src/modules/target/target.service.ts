import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../infrastructure/database/prisma.service';
import {
    CreateTargetGroupDto,
    UpdateTargetGroupDto,
    CreateTargetDto,
    UpdateTargetDto,
    BulkImportTargetDto,
    TargetQueryDto,
    TargetGroupQueryDto,
    CsvImportResultDto,
} from './dto/target.dto';

@Injectable()
export class TargetService {
    constructor(private prisma: PrismaService) { }

    // ========================================
    // TARGET GROUPS
    // ========================================

    async createGroup(organizationId: string, dto: CreateTargetGroupDto) {
        return this.prisma.targetGroup.create({
            data: {
                organizationId,
                name: dto.name,
                description: dto.description,
                projectId: dto.projectId,
            },
            include: {
                _count: { select: { targets: true } },
            },
        });
    }

    async findAllGroups(organizationId: string, query: TargetGroupQueryDto) {
        const { projectId, search, page = 1, limit = 20 } = query;
        const skip = (page - 1) * limit;

        const where: any = { organizationId };
        if (projectId) where.projectId = projectId;
        if (search) {
            where.OR = [
                { name: { contains: search, mode: 'insensitive' } },
                { description: { contains: search, mode: 'insensitive' } },
            ];
        }

        const [groups, total] = await Promise.all([
            this.prisma.targetGroup.findMany({
                where,
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' },
                include: {
                    project: { select: { id: true, name: true } },
                    _count: { select: { targets: true } },
                },
            }),
            this.prisma.targetGroup.count({ where }),
        ]);

        return {
            data: groups,
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }

    async findOneGroup(organizationId: string, id: string) {
        const group = await this.prisma.targetGroup.findFirst({
            where: { id, organizationId },
            include: {
                project: true,
                _count: { select: { targets: true } },
            },
        });

        if (!group) {
            throw new NotFoundException('Target group not found');
        }

        return group;
    }

    async updateGroup(organizationId: string, id: string, dto: UpdateTargetGroupDto) {
        await this.findOneGroup(organizationId, id);

        return this.prisma.targetGroup.update({
            where: { id },
            data: {
                name: dto.name,
                description: dto.description,
                projectId: dto.projectId,
            },
            include: {
                _count: { select: { targets: true } },
            },
        });
    }

    async deleteGroup(organizationId: string, id: string) {
        await this.findOneGroup(organizationId, id);
        await this.prisma.targetGroup.delete({ where: { id } });
        return { message: 'Target group deleted successfully' };
    }

    async duplicateGroup(organizationId: string, id: string) {
        const original = await this.findOneGroup(organizationId, id);

        // Get all targets in the group
        const targets = await this.prisma.target.findMany({
            where: { groupId: id },
        });

        // Create new group with targets
        const newGroup = await this.prisma.targetGroup.create({
            data: {
                organizationId,
                name: `${original.name} (Copy)`,
                description: original.description,
                projectId: original.projectId,
                targets: {
                    create: targets.map((t: { email: string; firstName: string | null; lastName: string | null; position: string | null; department: string | null; metadata: any }) => ({
                        organizationId,
                        email: t.email,
                        firstName: t.firstName,
                        lastName: t.lastName,
                        position: t.position,
                        department: t.department,
                        metadata: t.metadata as any,
                    })),
                },
            },
            include: {
                _count: { select: { targets: true } },
            },
        });

        return newGroup;
    }

    // ========================================
    // INDIVIDUAL TARGETS
    // ========================================

    async createTarget(organizationId: string, groupId: string, dto: CreateTargetDto) {
        await this.findOneGroup(organizationId, groupId);

        // Check for duplicate email in the same group
        const existing = await this.prisma.target.findFirst({
            where: { organizationId, groupId, email: dto.email },
        });

        if (existing) {
            throw new ConflictException('Target with this email already exists in this group');
        }

        return this.prisma.target.create({
            data: {
                organizationId,
                groupId,
                email: dto.email,
                firstName: dto.firstName,
                lastName: dto.lastName,
                position: dto.position,
                department: dto.department,
                metadata: dto.metadata || {},
            },
        });
    }

    async findAllTargets(organizationId: string, groupId: string, query: TargetQueryDto) {
        const { search, department, page = 1, limit = 50 } = query;
        const skip = (page - 1) * limit;

        await this.findOneGroup(organizationId, groupId);

        const where: any = { organizationId, groupId };
        if (department) where.department = department;
        if (search) {
            where.OR = [
                { email: { contains: search, mode: 'insensitive' } },
                { firstName: { contains: search, mode: 'insensitive' } },
                { lastName: { contains: search, mode: 'insensitive' } },
                { position: { contains: search, mode: 'insensitive' } },
            ];
        }

        const [targets, total] = await Promise.all([
            this.prisma.target.findMany({
                where,
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' },
            }),
            this.prisma.target.count({ where }),
        ]);

        return {
            data: targets,
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }

    async findOneTarget(organizationId: string, groupId: string, id: string) {
        const target = await this.prisma.target.findFirst({
            where: { id, organizationId, groupId },
        });

        if (!target) {
            throw new NotFoundException('Target not found');
        }

        return target;
    }

    async updateTarget(organizationId: string, groupId: string, id: string, dto: UpdateTargetDto) {
        await this.findOneTarget(organizationId, groupId, id);

        return this.prisma.target.update({
            where: { id },
            data: {
                email: dto.email,
                firstName: dto.firstName,
                lastName: dto.lastName,
                position: dto.position,
                department: dto.department,
                metadata: dto.metadata,
            },
        });
    }

    async deleteTarget(organizationId: string, groupId: string, id: string) {
        await this.findOneTarget(organizationId, groupId, id);
        await this.prisma.target.delete({ where: { id } });
        return { message: 'Target deleted successfully' };
    }

    // ========================================
    // BULK OPERATIONS
    // ========================================

    async bulkImport(
        organizationId: string,
        groupId: string,
        dto: BulkImportTargetDto,
    ): Promise<CsvImportResultDto> {
        await this.findOneGroup(organizationId, groupId);

        const result: CsvImportResultDto = {
            imported: 0,
            skipped: 0,
            errors: [],
        };

        for (let i = 0; i < dto.targets.length; i++) {
            const target = dto.targets[i];

            try {
                // Check for duplicate
                const existing = await this.prisma.target.findFirst({
                    where: { organizationId, groupId, email: target.email },
                });

                if (existing) {
                    result.skipped++;
                    continue;
                }

                await this.prisma.target.create({
                    data: {
                        organizationId,
                        groupId,
                        email: target.email,
                        firstName: target.firstName,
                        lastName: target.lastName,
                        position: target.position,
                        department: target.department,
                        metadata: target.metadata || {},
                    },
                });

                result.imported++;
            } catch (error) {
                result.errors.push({
                    row: i + 1,
                    email: target.email,
                    error: error.message,
                });
            }
        }

        return result;
    }

    async bulkDelete(organizationId: string, groupId: string, targetIds: string[]) {
        await this.findOneGroup(organizationId, groupId);

        const deleteResult = await this.prisma.target.deleteMany({
            where: {
                id: { in: targetIds },
                organizationId,
                groupId,
            },
        });

        return { deleted: deleteResult.count };
    }

    async parseCsv(csvContent: string): Promise<CreateTargetDto[]> {
        const lines = csvContent.trim().split('\n');
        if (lines.length < 2) {
            throw new Error('CSV must have at least a header and one data row');
        }

        const headers = lines[0].toLowerCase().split(',').map((h) => h.trim());
        const emailIndex = headers.findIndex((h) => h === 'email');

        if (emailIndex === -1) {
            throw new Error('CSV must have an "email" column');
        }

        const targets: CreateTargetDto[] = [];

        for (let i = 1; i < lines.length; i++) {
            const values = lines[i].split(',').map((v) => v.trim());

            if (!values[emailIndex]) continue;

            const target: CreateTargetDto = {
                email: values[emailIndex],
                firstName: values[headers.indexOf('first_name')] || values[headers.indexOf('firstname')] || undefined,
                lastName: values[headers.indexOf('last_name')] || values[headers.indexOf('lastname')] || undefined,
                position: values[headers.indexOf('position')] || values[headers.indexOf('title')] || undefined,
                department: values[headers.indexOf('department')] || undefined,
            };

            targets.push(target);
        }

        return targets;
    }
}
