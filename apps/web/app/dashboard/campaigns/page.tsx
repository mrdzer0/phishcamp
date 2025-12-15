"use client";

import { useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Plus,
    Search,
    Filter,
    MoreHorizontal,
    Play,
    Pause,
    Trash2,
    Eye,
    Copy,
} from "lucide-react";

// Mock data
const campaigns = [
    {
        id: "1",
        name: "Q4 Security Awareness",
        status: "RUNNING",
        template: "Office 365 Password Reset",
        targets: 450,
        sent: 420,
        opened: 180,
        clicked: 87,
        submitted: 23,
        createdAt: "2024-01-15",
    },
    {
        id: "2",
        name: "IT Department Phishing Drill",
        status: "COMPLETED",
        template: "IT Support Ticket",
        targets: 120,
        sent: 120,
        opened: 89,
        clicked: 45,
        submitted: 12,
        createdAt: "2024-01-10",
    },
    {
        id: "3",
        name: "Finance Team Simulation",
        status: "SCHEDULED",
        template: "Invoice Approval",
        targets: 80,
        sent: 0,
        opened: 0,
        clicked: 0,
        submitted: 0,
        createdAt: "2024-01-08",
    },
    {
        id: "4",
        name: "Executive Training",
        status: "DRAFT",
        template: "Board Meeting Invite",
        targets: 25,
        sent: 0,
        opened: 0,
        clicked: 0,
        submitted: 0,
        createdAt: "2024-01-05",
    },
    {
        id: "5",
        name: "New Employee Onboarding Test",
        status: "PAUSED",
        template: "HR Document Review",
        targets: 35,
        sent: 20,
        opened: 15,
        clicked: 8,
        submitted: 3,
        createdAt: "2024-01-03",
    },
];

function getStatusBadge(status: string) {
    const variants: Record<string, "success" | "warning" | "info" | "secondary" | "destructive"> = {
        RUNNING: "success",
        COMPLETED: "info",
        SCHEDULED: "warning",
        DRAFT: "secondary",
        PAUSED: "destructive",
    };
    return <Badge variant={variants[status] || "secondary"}>{status}</Badge>;
}

export default function CampaignsPage() {
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState<string | null>(null);

    const filteredCampaigns = campaigns.filter((campaign) => {
        const matchesSearch = campaign.name.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesStatus = !statusFilter || campaign.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Campaigns</h1>
                    <p className="text-muted-foreground mt-1">Manage your phishing campaigns</p>
                </div>
                <Link href="/dashboard/campaigns/new">
                    <Button>
                        <Plus className="mr-2 h-4 w-4" />
                        New Campaign
                    </Button>
                </Link>
            </div>

            {/* Filters */}
            <Card>
                <CardContent className="p-4">
                    <div className="flex gap-4">
                        <div className="relative flex-1 max-w-sm">
                            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                placeholder="Search campaigns..."
                                className="pl-10"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                        <div className="flex gap-2">
                            {["RUNNING", "COMPLETED", "SCHEDULED", "DRAFT"].map((status) => (
                                <Button
                                    key={status}
                                    variant={statusFilter === status ? "default" : "outline"}
                                    size="sm"
                                    onClick={() => setStatusFilter(statusFilter === status ? null : status)}
                                >
                                    {status}
                                </Button>
                            ))}
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Campaigns Table */}
            <Card>
                <CardContent className="p-0">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-slate-50 border-b">
                                <tr className="text-left">
                                    <th className="px-6 py-4 font-medium text-muted-foreground">Campaign</th>
                                    <th className="px-6 py-4 font-medium text-muted-foreground">Status</th>
                                    <th className="px-6 py-4 font-medium text-muted-foreground">Targets</th>
                                    <th className="px-6 py-4 font-medium text-muted-foreground">Sent</th>
                                    <th className="px-6 py-4 font-medium text-muted-foreground">Opened</th>
                                    <th className="px-6 py-4 font-medium text-muted-foreground">Clicked</th>
                                    <th className="px-6 py-4 font-medium text-muted-foreground">Click Rate</th>
                                    <th className="px-6 py-4 font-medium text-muted-foreground">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {filteredCampaigns.map((campaign) => {
                                    const clickRate = campaign.sent > 0
                                        ? ((campaign.clicked / campaign.sent) * 100).toFixed(1)
                                        : "0.0";

                                    return (
                                        <tr key={campaign.id} className="hover:bg-slate-50 transition-colors">
                                            <td className="px-6 py-4">
                                                <div>
                                                    <Link
                                                        href={`/dashboard/campaigns/${campaign.id}`}
                                                        className="font-medium hover:text-primary"
                                                    >
                                                        {campaign.name}
                                                    </Link>
                                                    <p className="text-sm text-muted-foreground">{campaign.template}</p>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">{getStatusBadge(campaign.status)}</td>
                                            <td className="px-6 py-4">{campaign.targets}</td>
                                            <td className="px-6 py-4">{campaign.sent}</td>
                                            <td className="px-6 py-4">{campaign.opened}</td>
                                            <td className="px-6 py-4">{campaign.clicked}</td>
                                            <td className="px-6 py-4">
                                                <span className={parseFloat(clickRate) > 30 ? "text-red-600 font-medium" : ""}>
                                                    {clickRate}%
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2">
                                                    <Button variant="ghost" size="icon" title="View">
                                                        <Eye className="h-4 w-4" />
                                                    </Button>
                                                    {campaign.status === "RUNNING" ? (
                                                        <Button variant="ghost" size="icon" title="Pause">
                                                            <Pause className="h-4 w-4" />
                                                        </Button>
                                                    ) : campaign.status === "DRAFT" ? (
                                                        <Button variant="ghost" size="icon" title="Launch">
                                                            <Play className="h-4 w-4" />
                                                        </Button>
                                                    ) : null}
                                                    <Button variant="ghost" size="icon" title="Duplicate">
                                                        <Copy className="h-4 w-4" />
                                                    </Button>
                                                    <Button variant="ghost" size="icon" title="Delete" className="text-red-500 hover:text-red-700">
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
