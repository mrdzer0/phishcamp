import { Injectable, Logger, NotFoundException, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../infrastructure/database/prisma.service';

interface GoPhishCampaign {
    id: number;
    name: string;
    created_date: string;
    completed_date: string;
    template: GoPhishTemplate;
    page: GoPhishPage;
    status: string;
    results: GoPhishResult[];
    timeline: GoPhishEvent[];
    smtp: GoPhishSMTP;
    url: string;
    launch_date: string;
    send_by_date: string;
    groups: GoPhishGroup[];
}

interface GoPhishTemplate {
    id: number;
    name: string;
    subject: string;
    text: string;
    html: string;
    modified_date: string;
    attachments: any[];
}

interface GoPhishPage {
    id: number;
    name: string;
    html: string;
    capture_credentials: boolean;
    capture_passwords: boolean;
    redirect_url: string;
    modified_date: string;
}

interface GoPhishSMTP {
    id: number;
    name: string;
    host: string;
    username: string;
    from_address: string;
    ignore_cert_errors: boolean;
}

interface GoPhishGroup {
    id: number;
    name: string;
    targets: GoPhishTarget[];
    modified_date: string;
}

interface GoPhishTarget {
    email: string;
    first_name: string;
    last_name: string;
    position: string;
}

interface GoPhishResult {
    id: string;
    email: string;
    first_name: string;
    last_name: string;
    position: string;
    status: string;
    ip: string;
    latitude: number;
    longitude: number;
    send_date: string;
    reported: boolean;
}

interface GoPhishEvent {
    email: string;
    time: string;
    message: string;
    details: string;
}

@Injectable()
export class GoPhishService {
    private readonly logger = new Logger(GoPhishService.name);

    constructor(
        private prisma: PrismaService,
        private configService: ConfigService,
    ) { }

    // ========================================
    // API CLIENT METHODS
    // ========================================

    private async getClient(instanceId?: string) {
        let instance;

        if (instanceId) {
            instance = await this.prisma.goPhishInstance.findUnique({
                where: { id: instanceId },
            });
        } else {
            // Get default/available instance
            instance = await this.prisma.goPhishInstance.findFirst({
                where: { status: 'ACTIVE', isShared: true },
                orderBy: { currentCampaigns: 'asc' },
            });
        }

        if (!instance) {
            // Use config defaults
            return {
                url: this.configService.get<string>('GOPHISH_DEFAULT_URL'),
                apiKey: this.configService.get<string>('GOPHISH_DEFAULT_API_KEY'),
                instanceId: null,
            };
        }

        // Decrypt API key (simplified - in production use proper encryption)
        const apiKey = instance.apiKeyEncrypted; // TODO: decrypt

        return {
            url: instance.url,
            apiKey,
            instanceId: instance.id,
        };
    }

    private async request<T>(
        method: string,
        endpoint: string,
        body?: any,
        instanceId?: string,
    ): Promise<T> {
        const client = await this.getClient(instanceId);

        if (!client.url || !client.apiKey) {
            throw new BadRequestException('GoPhish is not configured');
        }

        const url = `${client.url}/api${endpoint}`;

        this.logger.debug(`GoPhish API: ${method} ${url}`);

        try {
            const response = await fetch(url, {
                method,
                headers: {
                    'Authorization': `Bearer ${client.apiKey}`,
                    'Content-Type': 'application/json',
                },
                body: body ? JSON.stringify(body) : undefined,
            });

            if (!response.ok) {
                const error = await response.text();
                throw new Error(`GoPhish API error: ${response.status} - ${error}`);
            }

            return response.json();
        } catch (error) {
            this.logger.error(`GoPhish API error: ${error.message}`);
            throw error;
        }
    }

    // ========================================
    // TEMPLATE SYNC
    // ========================================

    async syncEmailTemplate(template: any): Promise<{ id: number; instanceId: string | null }> {
        const payload = {
            name: `phishcamp_${template.id}`,
            subject: template.subject,
            text: template.textContent || '',
            html: template.htmlContent || '',
            attachments: template.attachments || [],
        };

        let result: GoPhishTemplate;

        if (template.gophishTemplateId) {
            // Update existing
            result = await this.request<GoPhishTemplate>(
                'PUT',
                `/templates/${template.gophishTemplateId}`,
                { ...payload, id: template.gophishTemplateId },
            );
        } else {
            // Create new
            result = await this.request<GoPhishTemplate>('POST', '/templates/', payload);
        }

        const client = await this.getClient();
        return { id: result.id, instanceId: client.instanceId };
    }

    async syncLandingPage(page: any): Promise<{ id: number; instanceId: string | null }> {
        const payload = {
            name: `phishcamp_${page.id}`,
            html: page.htmlContent,
            capture_credentials: page.captureCredentials,
            capture_passwords: page.capturePasswords,
            redirect_url: page.redirectUrl || '',
        };

        let result: GoPhishPage;

        if (page.gophishPageId) {
            result = await this.request<GoPhishPage>(
                'PUT',
                `/pages/${page.gophishPageId}`,
                { ...payload, id: page.gophishPageId },
            );
        } else {
            result = await this.request<GoPhishPage>('POST', '/pages/', payload);
        }

        const client = await this.getClient();
        return { id: result.id, instanceId: client.instanceId };
    }

    async syncTargetGroup(group: any, targets: any[]): Promise<{ id: number; instanceId: string | null }> {
        const payload = {
            name: `phishcamp_${group.id}`,
            targets: targets.map((t) => ({
                email: t.email,
                first_name: t.firstName || '',
                last_name: t.lastName || '',
                position: t.position || '',
            })),
        };

        let result: GoPhishGroup;

        if (group.gophishGroupId) {
            result = await this.request<GoPhishGroup>(
                'PUT',
                `/groups/${group.gophishGroupId}`,
                { ...payload, id: group.gophishGroupId },
            );
        } else {
            result = await this.request<GoPhishGroup>('POST', '/groups/', payload);
        }

        const client = await this.getClient();
        return { id: result.id, instanceId: client.instanceId };
    }

    async syncSendingProfile(smtp: any): Promise<{ id: number; instanceId: string | null }> {
        const payload = {
            name: `phishcamp_${smtp.id}`,
            host: smtp.type === 'CUSTOM' ? `${smtp.host}:${smtp.port}` : 'mailhog:1025',
            username: smtp.username || '',
            password: smtp.passwordEncrypted || '', // TODO: decrypt
            from_address: `${smtp.fromName || 'PhishCamp'} <${smtp.fromEmail}>`,
            ignore_cert_errors: true,
        };

        let result: GoPhishSMTP;

        if (smtp.gophishProfileId) {
            result = await this.request<GoPhishSMTP>(
                'PUT',
                `/smtp/${smtp.gophishProfileId}`,
                { ...payload, id: smtp.gophishProfileId },
            );
        } else {
            result = await this.request<GoPhishSMTP>('POST', '/smtp/', payload);
        }

        const client = await this.getClient();
        return { id: result.id, instanceId: client.instanceId };
    }

    // ========================================
    // CAMPAIGN OPERATIONS
    // ========================================

    async createCampaign(campaign: any): Promise<{ id: number; instanceId: string | null }> {
        // First sync all dependencies
        const [templateSync, pageSync, groupSync, smtpSync] = await Promise.all([
            this.syncEmailTemplate(campaign.emailTemplate),
            this.syncLandingPage(campaign.landingPage),
            this.syncTargetGroup(campaign.targetGroup, campaign.targetGroup.targets),
            this.syncSendingProfile(campaign.smtpConfig),
        ]);

        // Update local records with GoPhish IDs
        await Promise.all([
            this.prisma.emailTemplate.update({
                where: { id: campaign.emailTemplate.id },
                data: { gophishTemplateId: templateSync.id },
            }),
            this.prisma.landingPage.update({
                where: { id: campaign.landingPage.id },
                data: { gophishPageId: pageSync.id },
            }),
            this.prisma.targetGroup.update({
                where: { id: campaign.targetGroup.id },
                data: { gophishGroupId: groupSync.id },
            }),
            this.prisma.smtpConfig.update({
                where: { id: campaign.smtpConfig.id },
                data: { gophishProfileId: smtpSync.id },
            }),
        ]);

        // Create campaign in GoPhish
        const payload = {
            name: `phishcamp_${campaign.id}`,
            template: { id: templateSync.id },
            page: { id: pageSync.id },
            smtp: { id: smtpSync.id },
            url: campaign.phishingUrl || 'http://localhost:8080',
            launch_date: new Date().toISOString(),
            send_by_date: campaign.sendByDate?.toISOString() || null,
            groups: [{ id: groupSync.id }],
        };

        const result = await this.request<GoPhishCampaign>('POST', '/campaigns/', payload);

        return { id: result.id, instanceId: templateSync.instanceId };
    }

    async getCampaignResults(gophishCampaignId: number, instanceId?: string): Promise<GoPhishResult[]> {
        const campaign = await this.request<GoPhishCampaign>(
            'GET',
            `/campaigns/${gophishCampaignId}`,
            undefined,
            instanceId,
        );
        return campaign.results || [];
    }

    async getCampaignTimeline(gophishCampaignId: number, instanceId?: string): Promise<GoPhishEvent[]> {
        const campaign = await this.request<GoPhishCampaign>(
            'GET',
            `/campaigns/${gophishCampaignId}`,
            undefined,
            instanceId,
        );
        return campaign.timeline || [];
    }

    async completeCampaign(gophishCampaignId: number, instanceId?: string): Promise<void> {
        await this.request<any>(
            'DELETE',
            `/campaigns/${gophishCampaignId}`,
            undefined,
            instanceId,
        );
    }

    // ========================================
    // WEBHOOK HANDLING
    // ========================================

    async handleWebhook(payload: any): Promise<void> {
        this.logger.log(`Received GoPhish webhook: ${JSON.stringify(payload)}`);

        // Extract campaign name to find our campaign
        if (!payload.campaign_id) return;

        // Find campaign by gophish ID
        const campaign = await this.prisma.campaign.findFirst({
            where: { gophishCampaignId: payload.campaign_id },
        });

        if (!campaign) {
            this.logger.warn(`Campaign not found for GoPhish ID: ${payload.campaign_id}`);
            return;
        }

        // Map event type to status
        const statusMap: Record<string, string> = {
            'Email Sent': 'SENT',
            'Email Opened': 'OPENED',
            'Clicked Link': 'CLICKED',
            'Submitted Data': 'SUBMITTED',
            'Email Reported': 'REPORTED',
        };

        const status = statusMap[payload.message] || 'SENT';

        // Upsert result
        await this.prisma.campaignResult.upsert({
            where: {
                id: `${campaign.id}_${payload.email}`, // Composite key simulation
            },
            create: {
                campaignId: campaign.id,
                email: payload.email,
                status: status as any,
                sendDate: payload.message === 'Email Sent' ? new Date() : undefined,
                openDate: payload.message === 'Email Opened' ? new Date() : undefined,
                clickDate: payload.message === 'Clicked Link' ? new Date() : undefined,
                submitDate: payload.message === 'Submitted Data' ? new Date() : undefined,
                reportedDate: payload.message === 'Email Reported' ? new Date() : undefined,
                submittedData: payload.details ? JSON.parse(payload.details) : undefined,
                ipAddress: payload.details?.browser?.address,
                userAgent: payload.details?.browser?.user_agent,
            },
            update: {
                status: status as any,
                openDate: payload.message === 'Email Opened' ? new Date() : undefined,
                clickDate: payload.message === 'Clicked Link' ? new Date() : undefined,
                submitDate: payload.message === 'Submitted Data' ? new Date() : undefined,
                reportedDate: payload.message === 'Email Reported' ? new Date() : undefined,
                submittedData: payload.details ? JSON.parse(payload.details) : undefined,
                ipAddress: payload.details?.browser?.address,
                userAgent: payload.details?.browser?.user_agent,
            },
        });
    }

    // ========================================
    // SYNC RESULTS FROM GOPHISH
    // ========================================

    async syncCampaignResults(campaignId: string): Promise<void> {
        const campaign = await this.prisma.campaign.findUnique({
            where: { id: campaignId },
        });

        if (!campaign || !campaign.gophishCampaignId) {
            throw new NotFoundException('Campaign not synced with GoPhish');
        }

        const results = await this.getCampaignResults(
            campaign.gophishCampaignId,
            campaign.gophishInstanceId ?? undefined,
        );

        for (const result of results) {
            const statusMap: Record<string, string> = {
                'Email Sent': 'SENT',
                'Email Opened': 'OPENED',
                'Clicked Link': 'CLICKED',
                'Submitted Data': 'SUBMITTED',
                'Email Reported': 'REPORTED',
            };

            await this.prisma.campaignResult.upsert({
                where: {
                    id: result.id,
                },
                create: {
                    id: result.id,
                    campaignId,
                    email: result.email,
                    status: (statusMap[result.status] || 'SENT') as any,
                    ipAddress: result.ip,
                },
                update: {
                    status: (statusMap[result.status] || 'SENT') as any,
                    ipAddress: result.ip,
                },
            });
        }
    }
}
