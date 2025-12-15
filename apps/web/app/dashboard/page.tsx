"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Send,
    Users,
    MousePointerClick,
    FileText,
    ArrowUpRight,
    ArrowDownRight,
    Plus,
    TrendingUp,
} from "lucide-react";
import Link from "next/link";
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    BarChart,
    Bar,
    PieChart,
    Pie,
    Cell,
} from "recharts";

// Mock data
const stats = [
    {
        title: "Active Campaigns",
        value: "12",
        change: "+2",
        trend: "up",
        icon: Send,
        color: "text-blue-600",
        bg: "bg-blue-100",
    },
    {
        title: "Total Targets",
        value: "3,456",
        change: "+123",
        trend: "up",
        icon: Users,
        color: "text-green-600",
        bg: "bg-green-100",
    },
    {
        title: "Click Rate",
        value: "24.5%",
        change: "-2.3%",
        trend: "down",
        icon: MousePointerClick,
        color: "text-orange-600",
        bg: "bg-orange-100",
    },
    {
        title: "Templates",
        value: "48",
        change: "+5",
        trend: "up",
        icon: FileText,
        color: "text-purple-600",
        bg: "bg-purple-100",
    },
];

const chartData = [
    { name: "Jan", sent: 400, opened: 240, clicked: 80 },
    { name: "Feb", sent: 300, opened: 139, clicked: 50 },
    { name: "Mar", sent: 200, opened: 980, clicked: 200 },
    { name: "Apr", sent: 278, opened: 390, clicked: 120 },
    { name: "May", sent: 189, opened: 480, clicked: 180 },
    { name: "Jun", sent: 239, opened: 380, clicked: 130 },
    { name: "Jul", sent: 349, opened: 430, clicked: 160 },
];

const recentCampaigns = [
    { id: "1", name: "Q4 Security Awareness", status: "RUNNING", targets: 450, clicked: 87, rate: 19.3 },
    { id: "2", name: "IT Department Test", status: "COMPLETED", targets: 120, clicked: 45, rate: 37.5 },
    { id: "3", name: "Finance Phishing Sim", status: "SCHEDULED", targets: 80, clicked: 0, rate: 0 },
    { id: "4", name: "Executive Training", status: "DRAFT", targets: 25, clicked: 0, rate: 0 },
];

const pieData = [
    { name: "Sent", value: 65, color: "#3B82F6" },
    { name: "Opened", value: 45, color: "#10B981" },
    { name: "Clicked", value: 24, color: "#F59E0B" },
    { name: "Submitted", value: 12, color: "#EF4444" },
];

function getStatusBadge(status: string) {
    const variants: Record<string, "success" | "warning" | "info" | "secondary"> = {
        RUNNING: "success",
        COMPLETED: "info",
        SCHEDULED: "warning",
        DRAFT: "secondary",
    };
    return <Badge variant={variants[status] || "secondary"}>{status}</Badge>;
}

export default function DashboardPage() {
    return (
        <div className="space-y-6 animate-fade-in">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
                    <p className="text-muted-foreground mt-1">Welcome back! Here's your campaign overview.</p>
                </div>
                <Link href="/dashboard/campaigns/new">
                    <Button>
                        <Plus className="mr-2 h-4 w-4" />
                        New Campaign
                    </Button>
                </Link>
            </div>

            {/* Stats Grid */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {stats.map((stat) => (
                    <Card key={stat.title} className="hover:shadow-md transition-shadow">
                        <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                                <div className={`p-2 rounded-lg ${stat.bg}`}>
                                    <stat.icon className={`h-5 w-5 ${stat.color}`} />
                                </div>
                                <div className={`flex items-center text-sm ${stat.trend === "up" ? "text-green-600" : "text-red-600"}`}>
                                    {stat.change}
                                    {stat.trend === "up" ? (
                                        <ArrowUpRight className="h-4 w-4" />
                                    ) : (
                                        <ArrowDownRight className="h-4 w-4" />
                                    )}
                                </div>
                            </div>
                            <div className="mt-4">
                                <p className="text-2xl font-bold">{stat.value}</p>
                                <p className="text-sm text-muted-foreground">{stat.title}</p>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Charts Row */}
            <div className="grid gap-6 lg:grid-cols-3">
                {/* Area Chart */}
                <Card className="lg:col-span-2">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <TrendingUp className="h-5 w-5 text-muted-foreground" />
                            Campaign Performance
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="h-80">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={chartData}>
                                    <defs>
                                        <linearGradient id="colorSent" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
                                            <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                                        </linearGradient>
                                        <linearGradient id="colorOpened" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
                                            <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                                    <XAxis dataKey="name" stroke="#94A3B8" />
                                    <YAxis stroke="#94A3B8" />
                                    <Tooltip
                                        contentStyle={{
                                            backgroundColor: "white",
                                            border: "1px solid #E2E8F0",
                                            borderRadius: "8px",
                                        }}
                                    />
                                    <Area
                                        type="monotone"
                                        dataKey="sent"
                                        stroke="#3B82F6"
                                        fillOpacity={1}
                                        fill="url(#colorSent)"
                                    />
                                    <Area
                                        type="monotone"
                                        dataKey="opened"
                                        stroke="#10B981"
                                        fillOpacity={1}
                                        fill="url(#colorOpened)"
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>

                {/* Pie Chart */}
                <Card>
                    <CardHeader>
                        <CardTitle>Response Distribution</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="h-64">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={pieData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={80}
                                        paddingAngle={5}
                                        dataKey="value"
                                    >
                                        {pieData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                        <div className="grid grid-cols-2 gap-2 mt-4">
                            {pieData.map((item) => (
                                <div key={item.name} className="flex items-center gap-2">
                                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                                    <span className="text-sm text-muted-foreground">{item.name}</span>
                                    <span className="text-sm font-medium ml-auto">{item.value}%</span>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Recent Campaigns */}
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle>Recent Campaigns</CardTitle>
                    <Link href="/dashboard/campaigns">
                        <Button variant="ghost" size="sm">
                            View all
                        </Button>
                    </Link>
                </CardHeader>
                <CardContent>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b text-left">
                                    <th className="pb-3 font-medium text-muted-foreground">Campaign</th>
                                    <th className="pb-3 font-medium text-muted-foreground">Status</th>
                                    <th className="pb-3 font-medium text-muted-foreground">Targets</th>
                                    <th className="pb-3 font-medium text-muted-foreground">Clicked</th>
                                    <th className="pb-3 font-medium text-muted-foreground">Click Rate</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {recentCampaigns.map((campaign) => (
                                    <tr key={campaign.id} className="hover:bg-slate-50">
                                        <td className="py-4">
                                            <Link href={`/dashboard/campaigns/${campaign.id}`} className="font-medium hover:text-primary">
                                                {campaign.name}
                                            </Link>
                                        </td>
                                        <td className="py-4">{getStatusBadge(campaign.status)}</td>
                                        <td className="py-4">{campaign.targets}</td>
                                        <td className="py-4">{campaign.clicked}</td>
                                        <td className="py-4">
                                            <span className={campaign.rate > 30 ? "text-red-600 font-medium" : ""}>
                                                {campaign.rate}%
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
