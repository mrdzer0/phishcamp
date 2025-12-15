import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../infrastructure/database/prisma.service';
import { CreateSmtpConfigDto, UpdateSmtpConfigDto, SmtpQueryDto } from './dto/smtp.dto';
import * as crypto from 'crypto';

@Injectable()
export class SmtpService {
    private readonly logger = new Logger(SmtpService.name);
    private readonly encryptionKey: string;

    constructor(
        private prisma: PrismaService,
        private configService: ConfigService,
    ) {
        this.encryptionKey = this.configService.get<string>('ENCRYPTION_KEY') || 'default-key-32-chars-long!!!!!!';
    }

    // ========================================
    // ENCRYPTION HELPERS
    // ========================================

    private encrypt(text: string): string {
        const iv = crypto.randomBytes(16);
        const key = crypto.scryptSync(this.encryptionKey, 'salt', 32);
        const cipher = crypto.createCipheriv('aes-256-cbc', key, iv);
        let encrypted = cipher.update(text, 'utf8', 'hex');
        encrypted += cipher.final('hex');
        return iv.toString('hex') + ':' + encrypted;
    }

    private decrypt(encryptedText: string): string {
        try {
            const [ivHex, encrypted] = encryptedText.split(':');
            const iv = Buffer.from(ivHex, 'hex');
            const key = crypto.scryptSync(this.encryptionKey, 'salt', 32);
            const decipher = crypto.createDecipheriv('aes-256-cbc', key, iv);
            let decrypted = decipher.update(encrypted, 'hex', 'utf8');
            decrypted += decipher.final('utf8');
            return decrypted;
        } catch {
            return '';
        }
    }

    // ========================================
    // CRUD OPERATIONS
    // ========================================

    async create(organizationId: string, dto: CreateSmtpConfigDto) {
        // Validate custom SMTP has required fields
        if (dto.type === 'CUSTOM') {
            if (!dto.host || !dto.port) {
                throw new BadRequestException('Custom SMTP requires host and port');
            }
        }

        // Encrypt password if provided
        const passwordEncrypted = dto.password ? this.encrypt(dto.password) : null;

        // If setting as default, unset other defaults
        if (dto.isDefault) {
            await this.prisma.smtpConfig.updateMany({
                where: { organizationId, isDefault: true },
                data: { isDefault: false },
            });
        }

        const config = await this.prisma.smtpConfig.create({
            data: {
                organizationId,
                name: dto.name,
                type: dto.type,
                host: dto.host,
                port: dto.port,
                username: dto.username,
                passwordEncrypted,
                useTls: dto.useTls ?? true,
                domainId: dto.domainId,
                provider: dto.provider,
                fromEmail: dto.fromEmail,
                fromName: dto.fromName,
                isDefault: dto.isDefault ?? false,
                isVerified: false,
            },
            include: {
                domain: true,
            },
        });

        return this.sanitizeConfig(config);
    }

    async findAll(organizationId: string, query: SmtpQueryDto) {
        const { type, isVerified, page = 1, limit = 20 } = query;
        const skip = (page - 1) * limit;

        const where: any = { organizationId };
        if (type) where.type = type;
        if (isVerified !== undefined) where.isVerified = isVerified;

        const [configs, total] = await Promise.all([
            this.prisma.smtpConfig.findMany({
                where,
                skip,
                take: limit,
                orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
                include: {
                    domain: true,
                },
            }),
            this.prisma.smtpConfig.count({ where }),
        ]);

        return {
            data: configs.map((c: any) => this.sanitizeConfig(c)),
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }

    async findOne(organizationId: string, id: string) {
        const config = await this.prisma.smtpConfig.findFirst({
            where: { id, organizationId },
            include: {
                domain: true,
            },
        });

        if (!config) {
            throw new NotFoundException('SMTP configuration not found');
        }

        return this.sanitizeConfig(config);
    }

    async update(organizationId: string, id: string, dto: UpdateSmtpConfigDto) {
        await this.findOne(organizationId, id);

        // If setting as default, unset other defaults
        if (dto.isDefault) {
            await this.prisma.smtpConfig.updateMany({
                where: { organizationId, isDefault: true, id: { not: id } },
                data: { isDefault: false },
            });
        }

        // Encrypt new password if provided
        const passwordEncrypted = dto.password ? this.encrypt(dto.password) : undefined;

        const config = await this.prisma.smtpConfig.update({
            where: { id },
            data: {
                name: dto.name,
                host: dto.host,
                port: dto.port,
                username: dto.username,
                passwordEncrypted,
                useTls: dto.useTls,
                fromEmail: dto.fromEmail,
                fromName: dto.fromName,
                isDefault: dto.isDefault,
                // Reset verified status if connection details changed
                isVerified: dto.host || dto.port || dto.username || dto.password ? false : undefined,
            },
            include: {
                domain: true,
            },
        });

        return this.sanitizeConfig(config);
    }

    async delete(organizationId: string, id: string) {
        await this.findOne(organizationId, id);

        // Check if used by any campaigns
        const campaignsUsingSmtp = await this.prisma.campaign.count({
            where: { smtpConfigId: id },
        });

        if (campaignsUsingSmtp > 0) {
            throw new BadRequestException(`Cannot delete SMTP config used by ${campaignsUsingSmtp} campaigns`);
        }

        await this.prisma.smtpConfig.delete({ where: { id } });
        return { message: 'SMTP configuration deleted successfully' };
    }

    // ========================================
    // CONNECTION TESTING
    // ========================================

    async testConnection(organizationId: string, id: string, testEmail: string) {
        const config = await this.prisma.smtpConfig.findFirst({
            where: { id, organizationId },
        });

        if (!config) {
            throw new NotFoundException('SMTP configuration not found');
        }

        if (config.type === 'MANAGED') {
            // For managed SMTP, check domain verification
            if (config.domainId) {
                const domain = await this.prisma.domain.findUnique({
                    where: { id: config.domainId },
                });
                if (!domain || domain.status !== 'VERIFIED') {
                    throw new BadRequestException('Domain must be verified before testing managed SMTP');
                }
            }
            // Managed SMTP testing would go through provider API
            return this.testManagedSmtp(config, testEmail);
        }

        // Test custom SMTP connection
        return this.testCustomSmtp(config, testEmail);
    }

    private async testCustomSmtp(config: any, testEmail: string) {
        const nodemailer = await import('nodemailer');

        const transporter = nodemailer.createTransport({
            host: config.host,
            port: config.port,
            secure: config.port === 465,
            auth: config.username ? {
                user: config.username,
                pass: config.passwordEncrypted ? this.decrypt(config.passwordEncrypted) : '',
            } : undefined,
            tls: {
                rejectUnauthorized: false,
            },
        });

        try {
            // Verify connection
            await transporter.verify();

            // Send test email
            await transporter.sendMail({
                from: `${config.fromName || 'PhishCamp'} <${config.fromEmail}>`,
                to: testEmail,
                subject: 'PhishCamp SMTP Test',
                text: 'This is a test email from PhishCamp. If you received this, your SMTP configuration is working correctly!',
                html: `
          <div style="font-family: Arial, sans-serif; padding: 20px;">
            <h2>✅ SMTP Test Successful</h2>
            <p>This is a test email from PhishCamp.</p>
            <p>If you received this, your SMTP configuration is working correctly!</p>
            <hr>
            <p style="color: #666; font-size: 12px;">
              Configuration: ${config.name}<br>
              Host: ${config.host}:${config.port}
            </p>
          </div>
        `,
            });

            // Mark as verified
            await this.prisma.smtpConfig.update({
                where: { id: config.id },
                data: { isVerified: true },
            });

            return {
                success: true,
                message: 'Test email sent successfully',
                details: {
                    host: config.host,
                    port: config.port,
                    testEmailSentTo: testEmail,
                },
            };
        } catch (error: any) {
            this.logger.error(`SMTP test failed: ${error.message}`);
            return {
                success: false,
                message: 'SMTP connection test failed',
                error: error.message,
            };
        }
    }

    private async testManagedSmtp(config: any, testEmail: string) {
        // TODO: Implement AWS SES / Mailgun / SendGrid testing
        // For now, return a mock response
        return {
            success: true,
            message: 'Managed SMTP ready (provider: ' + (config.provider || 'default') + ')',
            details: {
                provider: config.provider,
                fromEmail: config.fromEmail,
            },
        };
    }

    // ========================================
    // HELPERS
    // ========================================

    private sanitizeConfig(config: any) {
        // Remove sensitive data from response
        const { passwordEncrypted, ...safe } = config;
        return {
            ...safe,
            hasPassword: !!passwordEncrypted,
        };
    }

    async getDefault(organizationId: string) {
        const config = await this.prisma.smtpConfig.findFirst({
            where: { organizationId, isDefault: true, isVerified: true },
        });

        if (!config) {
            // Fallback to any verified config
            return this.prisma.smtpConfig.findFirst({
                where: { organizationId, isVerified: true },
            });
        }

        return config;
    }
}
