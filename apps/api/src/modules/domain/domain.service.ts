import { Injectable, NotFoundException, ConflictException, BadRequestException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../infrastructure/database/prisma.service';
import { CreateDomainDto, DomainQueryDto, DomainDnsRecords, DnsRecord } from './dto/domain.dto';
import * as dns from 'dns';
import { promisify } from 'util';

const resolveTxt = promisify(dns.resolveTxt);
const resolveCname = promisify(dns.resolveCname);
const resolveMx = promisify(dns.resolveMx);

@Injectable()
export class DomainService {
    private readonly logger = new Logger(DomainService.name);
    private readonly platformDomain: string;

    constructor(
        private prisma: PrismaService,
        private configService: ConfigService,
    ) {
        this.platformDomain = this.configService.get<string>('PLATFORM_DOMAIN') || 'phishcamp.io';
    }

    // ========================================
    // CRUD OPERATIONS
    // ========================================

    async create(organizationId: string, dto: CreateDomainDto) {
        // Check if domain already exists for this org
        const existing = await this.prisma.domain.findFirst({
            where: { organizationId, domain: dto.domain.toLowerCase() },
        });

        if (existing) {
            throw new ConflictException('Domain already registered for this organization');
        }

        // Generate DNS records
        const dnsRecords = this.generateDnsRecords(dto.domain, organizationId);

        const domain = await this.prisma.domain.create({
            data: {
                organizationId,
                domain: dto.domain.toLowerCase(),
                status: 'PENDING',
                dnsRecords: dnsRecords as any,
            },
        });

        return {
            ...domain,
            dnsRecords: dnsRecords,
        };
    }

    async findAll(organizationId: string, query: DomainQueryDto) {
        const { status, search, page = 1, limit = 20 } = query;
        const skip = (page - 1) * limit;

        const where: any = { organizationId };
        if (status) where.status = status;
        if (search) {
            where.domain = { contains: search, mode: 'insensitive' };
        }

        const [domains, total] = await Promise.all([
            this.prisma.domain.findMany({
                where,
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' },
            }),
            this.prisma.domain.count({ where }),
        ]);

        return {
            data: domains,
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }

    async findOne(organizationId: string, id: string) {
        const domain = await this.prisma.domain.findFirst({
            where: { id, organizationId },
        });

        if (!domain) {
            throw new NotFoundException('Domain not found');
        }

        return domain;
    }

    async delete(organizationId: string, id: string) {
        const domain = await this.findOne(organizationId, id);

        // Check if used by SMTP configs
        const smtpConfigsUsingDomain = await this.prisma.smtpConfig.count({
            where: { domainId: id },
        });

        if (smtpConfigsUsingDomain > 0) {
            throw new BadRequestException(`Cannot delete domain used by ${smtpConfigsUsingDomain} SMTP configurations`);
        }

        await this.prisma.domain.delete({ where: { id } });
        return { message: 'Domain deleted successfully' };
    }

    // ========================================
    // DNS RECORD GENERATION
    // ========================================

    private generateDnsRecords(domain: string, organizationId: string): DomainDnsRecords {
        // Generate unique verification token
        const verificationToken = `phishcamp-verify-${Buffer.from(organizationId).toString('base64').slice(0, 16)}`;

        return {
            spf: {
                type: 'TXT',
                name: domain,
                value: `v=spf1 include:_spf.${this.platformDomain} ~all`,
            },
            dkim: [
                {
                    type: 'CNAME',
                    name: `pc1._domainkey.${domain}`,
                    value: `pc1._domainkey.${this.platformDomain}`,
                },
                {
                    type: 'CNAME',
                    name: `pc2._domainkey.${domain}`,
                    value: `pc2._domainkey.${this.platformDomain}`,
                },
            ],
            dmarc: {
                type: 'TXT',
                name: `_dmarc.${domain}`,
                value: `v=DMARC1; p=none; rua=mailto:dmarc@${this.platformDomain}`,
            },
            mx: {
                type: 'TXT',
                name: `_phishcamp-verify.${domain}`,
                value: verificationToken,
                priority: 10,
            },
        };
    }

    // ========================================
    // DNS VERIFICATION
    // ========================================

    async verifyDomain(organizationId: string, id: string) {
        const domain = await this.findOne(organizationId, id);
        const dnsRecords = domain.dnsRecords as unknown as DomainDnsRecords;

        if (!dnsRecords) {
            throw new BadRequestException('DNS records not generated for this domain');
        }

        // Update status to verifying
        await this.prisma.domain.update({
            where: { id },
            data: { status: 'VERIFYING' },
        });

        const verificationResults = {
            spf: false,
            dkim: false,
            dmarc: false,
            verification: false,
        };

        try {
            // 1. Verify SPF record
            verificationResults.spf = await this.verifyTxtRecord(
                domain.domain,
                dnsRecords.spf.value,
            );

            // 2. Verify DKIM CNAME records
            const dkimResults = await Promise.all(
                dnsRecords.dkim.map((record) => this.verifyCnameRecord(record.name, record.value))
            );
            verificationResults.dkim = dkimResults.every((r) => r);

            // 3. Verify DMARC record
            verificationResults.dmarc = await this.verifyTxtRecord(
                dnsRecords.dmarc.name,
                dnsRecords.dmarc.value,
            );

            // 4. Verify ownership token
            if (dnsRecords.mx) {
                verificationResults.verification = await this.verifyTxtRecord(
                    dnsRecords.mx.name,
                    dnsRecords.mx.value,
                );
            }

            // Check if all critical records are verified
            const isVerified = verificationResults.verification &&
                (verificationResults.spf || verificationResults.dkim);

            // Update domain status
            const newStatus = isVerified ? 'VERIFIED' : 'PENDING';
            await this.prisma.domain.update({
                where: { id },
                data: {
                    status: newStatus,
                    verifiedAt: isVerified ? new Date() : null,
                    dnsRecords: {
                        ...dnsRecords,
                        verificationResults,
                    } as any,
                },
            });

            return {
                domain: domain.domain,
                verified: isVerified,
                results: verificationResults,
                message: isVerified
                    ? 'Domain verified successfully!'
                    : 'Some DNS records are missing or incorrect. Please check and try again.',
                requiredRecords: {
                    spf: { expected: dnsRecords.spf, verified: verificationResults.spf },
                    dkim: { expected: dnsRecords.dkim, verified: verificationResults.dkim },
                    dmarc: { expected: dnsRecords.dmarc, verified: verificationResults.dmarc },
                    verification: { expected: dnsRecords.mx, verified: verificationResults.verification },
                },
            };
        } catch (error: any) {
            this.logger.error(`DNS verification error for ${domain.domain}: ${error.message}`);

            await this.prisma.domain.update({
                where: { id },
                data: { status: 'FAILED' },
            });

            return {
                domain: domain.domain,
                verified: false,
                error: error.message,
                message: 'DNS verification failed. Please ensure records are properly configured.',
            };
        }
    }

    private async verifyTxtRecord(name: string, expectedValue: string): Promise<boolean> {
        try {
            const records = await resolveTxt(name);
            // Flatten TXT records (they come as arrays of strings)
            const flatRecords = records.map((r) => r.join(''));

            return flatRecords.some((record) =>
                record.includes(expectedValue) || expectedValue.includes(record)
            );
        } catch (error: any) {
            if (error.code === 'ENOTFOUND' || error.code === 'ENODATA') {
                return false;
            }
            throw error;
        }
    }

    private async verifyCnameRecord(name: string, expectedValue: string): Promise<boolean> {
        try {
            const records = await resolveCname(name);
            return records.some((record) =>
                record.toLowerCase() === expectedValue.toLowerCase() ||
                record.toLowerCase().endsWith(expectedValue.toLowerCase())
            );
        } catch (error: any) {
            if (error.code === 'ENOTFOUND' || error.code === 'ENODATA') {
                return false;
            }
            throw error;
        }
    }

    // ========================================
    // HELPER METHODS
    // ========================================

    async getDnsRecords(organizationId: string, id: string) {
        const domain = await this.findOne(organizationId, id);

        if (!domain.dnsRecords) {
            const dnsRecords = this.generateDnsRecords(domain.domain, organizationId);

            await this.prisma.domain.update({
                where: { id },
                data: { dnsRecords: dnsRecords as any },
            });

            return dnsRecords;
        }

        return domain.dnsRecords;
    }

    async getVerifiedDomains(organizationId: string) {
        return this.prisma.domain.findMany({
            where: {
                organizationId,
                status: 'VERIFIED',
            },
            orderBy: { domain: 'asc' },
        });
    }
}
