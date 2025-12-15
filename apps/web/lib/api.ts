const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

interface FetchOptions extends RequestInit {
    token?: string;
    organizationId?: string;
}

class ApiClient {
    private baseUrl: string;

    constructor(baseUrl: string) {
        this.baseUrl = baseUrl;
    }

    private async request<T>(endpoint: string, options: FetchOptions = {}): Promise<T> {
        const { token, organizationId, ...fetchOptions } = options;

        const headers: Record<string, string> = {
            "Content-Type": "application/json",
            ...((options.headers as Record<string, string>) || {}),
        };

        if (token) {
            headers["Authorization"] = `Bearer ${token}`;
        }

        if (organizationId) {
            headers["x-organization-id"] = organizationId;
        }

        const response = await fetch(`${this.baseUrl}${endpoint}`, {
            ...fetchOptions,
            headers,
        });

        if (!response.ok) {
            const error = await response.json().catch(() => ({ message: "Request failed" }));
            throw new Error(error.message || `HTTP ${response.status}`);
        }

        return response.json();
    }

    // Auth
    async login(email: string, password: string) {
        return this.request<{
            accessToken: string;
            refreshToken: string;
            user: { id: string; email: string; name: string };
            organizations: { id: string; name: string; slug: string; role: string }[];
        }>("/auth/login", {
            method: "POST",
            body: JSON.stringify({ email, password }),
        });
    }

    async register(data: { email: string; password: string; name: string; organizationName?: string }) {
        return this.request<any>("/auth/register", {
            method: "POST",
            body: JSON.stringify(data),
        });
    }

    async getProfile(token: string) {
        return this.request<any>("/auth/me", { token });
    }

    // Campaigns
    async getCampaigns(token: string, orgId: string, params?: Record<string, string>) {
        const query = params ? `?${new URLSearchParams(params)}` : "";
        return this.request<any>(`/campaigns${query}`, { token, organizationId: orgId });
    }

    async getCampaign(token: string, orgId: string, id: string) {
        return this.request<any>(`/campaigns/${id}`, { token, organizationId: orgId });
    }

    async createCampaign(token: string, orgId: string, data: any) {
        return this.request<any>("/campaigns", {
            method: "POST",
            token,
            organizationId: orgId,
            body: JSON.stringify(data),
        });
    }

    async getCampaignStats(token: string, orgId: string, id: string) {
        return this.request<any>(`/campaigns/${id}/stats`, { token, organizationId: orgId });
    }

    // Templates
    async getEmailTemplates(token: string, orgId: string) {
        return this.request<any>("/templates/email", { token, organizationId: orgId });
    }

    async getLandingPages(token: string, orgId: string) {
        return this.request<any>("/templates/landing-page", { token, organizationId: orgId });
    }

    // Targets
    async getTargetGroups(token: string, orgId: string) {
        return this.request<any>("/targets/groups", { token, organizationId: orgId });
    }

    async getTargets(token: string, orgId: string, groupId: string) {
        return this.request<any>(`/targets/groups/${groupId}/targets`, { token, organizationId: orgId });
    }

    // SMTP
    async getSmtpConfigs(token: string, orgId: string) {
        return this.request<any>("/smtp", { token, organizationId: orgId });
    }

    // Domains
    async getDomains(token: string, orgId: string) {
        return this.request<any>("/domains", { token, organizationId: orgId });
    }

    async verifyDomain(token: string, orgId: string, id: string) {
        return this.request<any>(`/domains/${id}/verify`, {
            method: "POST",
            token,
            organizationId: orgId,
        });
    }
}

export const api = new ApiClient(API_BASE_URL);
