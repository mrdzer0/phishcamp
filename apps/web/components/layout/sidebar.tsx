"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/lib/store";
import {
    LayoutDashboard,
    Send,
    FileText,
    Users,
    Mail,
    Globe,
    Settings,
    LogOut,
    ChevronDown,
    Shield,
} from "lucide-react";

const navigation = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Campaigns", href: "/dashboard/campaigns", icon: Send },
    { name: "Templates", href: "/dashboard/templates", icon: FileText },
    { name: "Targets", href: "/dashboard/targets", icon: Users },
    { name: "SMTP", href: "/dashboard/smtp", icon: Mail },
    { name: "Domains", href: "/dashboard/domains", icon: Globe },
    { name: "Settings", href: "/dashboard/settings", icon: Settings },
];

export function Sidebar() {
    const pathname = usePathname();
    const { user, currentOrg, organizations, setCurrentOrg, logout } = useAuthStore();

    return (
        <div className="flex h-screen w-64 flex-col bg-slate-900 text-white">
            {/* Logo */}
            <div className="flex h-16 items-center gap-2 px-6 border-b border-slate-800">
                <Shield className="h-8 w-8 text-blue-500" />
                <span className="text-xl font-bold">PhishCamp</span>
            </div>

            {/* Organization Selector */}
            <div className="border-b border-slate-800 p-4">
                <button className="flex w-full items-center justify-between rounded-md bg-slate-800 px-3 py-2 text-sm hover:bg-slate-700">
                    <span className="truncate">{currentOrg?.name || "Select org"}</span>
                    <ChevronDown className="h-4 w-4" />
                </button>
            </div>

            {/* Navigation */}
            <nav className="flex-1 space-y-1 py-4 px-3 overflow-y-auto">
                {navigation.map((item) => {
                    const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
                    return (
                        <Link
                            key={item.name}
                            href={item.href}
                            className={cn(
                                "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                                isActive
                                    ? "bg-blue-600 text-white"
                                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                            )}
                        >
                            <item.icon className="h-5 w-5" />
                            {item.name}
                        </Link>
                    );
                })}
            </nav>

            {/* User Section */}
            <div className="border-t border-slate-800 p-4">
                <div className="flex items-center gap-3 mb-3">
                    <div className="h-9 w-9 rounded-full bg-blue-600 flex items-center justify-center text-sm font-medium">
                        {user?.name?.charAt(0).toUpperCase() || "U"}
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{user?.name}</p>
                        <p className="text-xs text-slate-400 truncate">{user?.email}</p>
                    </div>
                </div>
                <button
                    onClick={() => logout()}
                    className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-slate-300 hover:bg-slate-800"
                >
                    <LogOut className="h-4 w-4" />
                    Sign out
                </button>
            </div>
        </div>
    );
}
