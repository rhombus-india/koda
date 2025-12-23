import {
    Users,
    Settings,
    Workflow,
    LayoutTemplate,
    Plus,
    ArrowRight,
    Database,
    CheckCircle2,
    Clock,
    AlertCircle
} from "lucide-react";
import { DashboardLayout } from "~/components/dashboard-layout";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Badge } from "~/components/ui/badge";
import { ProtectedRoute } from "~/components/protected-route";


const stats = [
    { title: "Active Projects", value: "12", trend: "+2 this week", icon: Database, trendConfig: "up" },
    { title: "Running Jobs", value: "8", trend: "3 pending", icon: Settings, trendConfig: "neutral" },
    { title: "Active Workflows", value: "24", trend: "98% success rate", icon: Workflow, trendConfig: "up" },
    { title: "Dashboards", value: "15", trend: "5.2K views", icon: LayoutTemplate, trendConfig: "up" },
];

const recentProjects = [
    { name: "E-commerce Analytics", time: "2 minutes ago", status: "active" },
    { name: "Customer Data Pipeline", time: "15 minutes ago", status: "active" },
    { name: "Sales Reporting", time: "1 hour ago", status: "idle" },
    { name: "Marketing Metrics", time: "3 hours ago", status: "error" },
];

const recentActivity = [
    { text: "Job 'Daily ETL' completed successfully", time: "2 min ago", type: "success" },
    { text: "Workflow 'Customer Sync' started", time: "15 min ago", type: "info" },
    { text: "Job 'Legacy Import' failed - timeout", time: "1 hour ago", type: "error" },
    { text: "Dashboard 'Sales Overview' published", time: "2 hours ago", type: "success" },
];

export default function Dashboard() {
    return (
        <ProtectedRoute>
            <DashboardLayout>

                <div className="flex flex-col gap-8">
                    {/* Page Header */}
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
                            <p className="text-muted-foreground mt-1">Welcome back! Here's what's happening with your data.</p>
                        </div>
                        <Button className="bg-blue-600 hover:bg-blue-700 text-white rounded-lg px-6">
                            <Plus className="mr-2 h-4 w-4" /> New Project
                        </Button>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                        {stats.map((stat) => (
                            <Card key={stat.title} className="border-none shadow-sm">
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium text-muted-foreground">
                                        {stat.title}
                                    </CardTitle>
                                    <stat.icon className="h-4 w-4 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">{stat.value}</div>
                                    <p className={cn(
                                        "text-xs mt-1 font-medium",
                                        stat.trendConfig === "up" ? "text-emerald-500" : "text-slate-500"
                                    )}>
                                        {stat.trendConfig === "up" && "↗ "} {stat.trend}
                                    </p>
                                </CardContent>
                            </Card>
                        ))}
                    </div>

                    {/* Bottom Grid */}
                    <div className="grid gap-8 md:grid-cols-2">
                        {/* Recent Projects */}
                        <Card className="border-none shadow-sm overflow-hidden">
                            <CardHeader className="flex flex-row items-center justify-between pb-4">
                                <div className="flex flex-col gap-1">
                                    <CardTitle className="text-xl font-bold">Recent Projects</CardTitle>
                                    <p className="text-sm text-muted-foreground">Your most recently accessed projects</p>
                                </div>
                                <Button variant="ghost" size="sm" className="text-blue-600 hover:text-blue-700 hover:bg-blue-50">
                                    View all <ArrowRight className="ml-2 h-4 w-4" />
                                </Button>
                            </CardHeader>
                            <CardContent className="p-0">
                                <div className="divide-y divide-slate-100">
                                    {recentProjects.map((project) => (
                                        <div key={project.name} className="flex items-center justify-between p-6 hover:bg-slate-50 transition-colors cursor-pointer group">
                                            <div className="flex items-center gap-4">
                                                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                                                    <Database className="h-5 w-5" />
                                                </div>
                                                <div className="flex flex-col">
                                                    <span className="font-semibold text-slate-900">{project.name}</span>
                                                    <span className="text-sm text-slate-500 flex items-center gap-1">
                                                        <Clock className="h-3 w-3" /> {project.time}
                                                    </span>
                                                </div>
                                            </div>
                                            <Badge
                                                variant="secondary"
                                                className={cn(
                                                    "capitalize px-3 py-1 text-[10px] font-bold tracking-wider",
                                                    project.status === "active" ? "bg-blue-600 text-white hover:bg-blue-600" :
                                                        project.status === "idle" ? "bg-slate-100 text-slate-600 hover:bg-slate-100" :
                                                            "bg-rose-500 text-white hover:bg-rose-500"
                                                )}
                                            >
                                                {project.status}
                                            </Badge>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Recent Activity */}
                        <Card className="border-none shadow-sm">
                            <CardHeader className="flex flex-col gap-1 pb-4">
                                <CardTitle className="text-xl font-bold">Recent Activity</CardTitle>
                                <p className="text-sm text-muted-foreground">Latest events across your workspace</p>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-8 mt-2">
                                    {recentActivity.map((activity, i) => (
                                        <div key={i} className="flex items-start gap-4">
                                            <div className={cn(
                                                "mt-1 p-1 rounded-full",
                                                activity.type === "success" ? "bg-emerald-50 text-emerald-600" :
                                                    activity.type === "info" ? "bg-blue-50 text-blue-600" :
                                                        "bg-rose-50 text-rose-600"
                                            )}>
                                                {activity.type === "success" ? <CheckCircle2 className="h-4 w-4" /> :
                                                    activity.type === "info" ? <Settings className="h-4 w-4" /> :
                                                        <AlertCircle className="h-4 w-4" />}
                                            </div>
                                            <div className="flex flex-col gap-0.5">
                                                <p className="text-sm font-medium text-slate-900">{activity.text}</p>
                                                <p className="text-xs text-slate-500">{activity.time}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Resource Usage Placeholder */}
                    <Card className="border-none shadow-sm">
                        <CardContent className="p-8">
                            <h3 className="text-lg font-bold mb-2">Resource Usage</h3>
                            <p className="text-sm text-muted-foreground">Current billing period usage overview</p>
                            <div className="h-24 flex items-center justify-center border-2 border-dashed border-slate-200 rounded-xl mt-6 bg-slate-50/50">
                                <span className="text-sm text-slate-400">Chart rendering...</span>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Welcome Toast Placeholder at bottom right */}
                <div className="fixed bottom-8 right-8 z-50">
                    <div className="bg-white rounded-xl shadow-2xl p-6 border border-slate-100 flex flex-col gap-1 max-w-xs animate-in fade-in slide-in-from-bottom-5 duration-700">
                        <p className="font-bold text-slate-900">Welcome back!</p>
                        <p className="text-sm text-slate-500">You have successfully signed in.</p>
                    </div>
                </div>
            </DashboardLayout>
        </ProtectedRoute>
    );
}

function cn(...inputs: any[]) {
    return inputs.filter(Boolean).join(" ");
}
